import * as vscode from 'vscode';
import { ServicesProvider, ServiceItem } from './providers/servicesProvider';
import { MongoProvider } from './providers/mongoProvider';
import { RedisProvider } from './providers/redisProvider';
import { ActionsProvider, ActionItem } from './providers/actionsProvider';
import { TeamProvider } from './providers/teamProvider';
import { viewServiceLogs, restartService, shellIntoService } from './utils/docker';
import * as mongo from './utils/mongo';
import * as redis from './utils/redis';
import * as team from './utils/team';

let refreshInterval: NodeJS.Timeout | undefined;

export function activate(context: vscode.ExtensionContext): void {
  // --- Providers ---
  const servicesProvider = new ServicesProvider();
  const mongoProvider = new MongoProvider();
  const redisProvider = new RedisProvider();
  const actionsProvider = new ActionsProvider();
  const teamProvider = new TeamProvider();
  // Register tree views
  vscode.window.registerTreeDataProvider('zeno-services', servicesProvider);
  vscode.window.registerTreeDataProvider('zeno-mongo', mongoProvider);
  vscode.window.registerTreeDataProvider('zeno-redis', redisProvider);
  vscode.window.registerTreeDataProvider('zeno-actions', actionsProvider);
  vscode.window.registerTreeDataProvider('zeno-team', teamProvider);

  // --- Commands ---
  context.subscriptions.push(
    // Refresh
    vscode.commands.registerCommand('zenoAdmin.refreshServices', () => servicesProvider.refresh()),
    vscode.commands.registerCommand('zenoAdmin.refreshMongo', () => mongoProvider.refresh()),
    vscode.commands.registerCommand('zenoAdmin.refreshRedis', () => redisProvider.refresh()),
    // Service actions
    vscode.commands.registerCommand('zenoAdmin.viewLogs', (item: ServiceItem) => {
      viewServiceLogs(item.serviceName);
    }),
    vscode.commands.registerCommand('zenoAdmin.shellService', (item: ServiceItem) => {
      shellIntoService(item.serviceName);
    }),
    vscode.commands.registerCommand('zenoAdmin.openInBrowser', (item: ServiceItem) => {
      if (item.webUrl) {
        vscode.env.openExternal(vscode.Uri.parse(item.webUrl));
      }
    }),
    vscode.commands.registerCommand('zenoAdmin.restartService', async (item: ServiceItem) => {
      const confirm = await vscode.window.showWarningMessage(
        `Restart service "${item.serviceName}"?`,
        'Restart',
        'Cancel'
      );
      if (confirm === 'Restart') {
        restartService(item.serviceName);
        // Refresh after a delay to pick up new status
        setTimeout(() => servicesProvider.refresh(), 3000);
      }
    }),

    // MongoDB preview
    vscode.commands.registerCommand('zenoAdmin.previewDocument', async (collection: string, id: string) => {
      try {
        const doc = await mongo.getDocumentById(collection, id);
        if (!doc) {
          vscode.window.showInformationMessage('Document not found');
          return;
        }
        const content = JSON.stringify(doc, null, 2);
        const uri = vscode.Uri.parse(`untitled:${collection}/${id}.json`);
        const document = await vscode.workspace.openTextDocument({ content, language: 'json' });
        await vscode.window.showTextDocument(document, { preview: true });
      } catch (err: any) {
        vscode.window.showErrorMessage(`Failed to load document: ${err.message}`);
      }
    }),

    // Redis preview
    vscode.commands.registerCommand('zenoAdmin.previewRedisKey', async (key: string) => {
      try {
        const value = await redis.getKeyValue(key);
        const document = await vscode.workspace.openTextDocument({ content: value, language: 'json' });
        await vscode.window.showTextDocument(document, { preview: true });
      } catch (err: any) {
        vscode.window.showErrorMessage(`Failed to load key: ${err.message}`);
      }
    }),

    // Redis delete
    vscode.commands.registerCommand('zenoAdmin.deleteRedisKey', async (item: { label: string }) => {
      const key = typeof item.label === 'string' ? item.label : String(item.label);
      const confirm = await vscode.window.showWarningMessage(
        `Delete Redis key "${key}"?`,
        'Delete',
        'Cancel'
      );
      if (confirm === 'Delete') {
        await redis.deleteKey(key);
        redisProvider.refresh();
      }
    }),

    // Team commands
    vscode.commands.registerCommand('zenoAdmin.refreshTeam', () => teamProvider.refresh()),
    vscode.commands.registerCommand('zenoAdmin.startTeam', () => {
      const terminal = vscode.window.createTerminal('Zeno Team');
      terminal.sendText('scripts/zeno-start.sh');
      terminal.show();
      setTimeout(() => teamProvider.refresh(), 5000);
    }),
    vscode.commands.registerCommand('zenoAdmin.stopTeam', () => {
      const terminal = vscode.window.createTerminal('Zeno Team Stop');
      terminal.sendText('scripts/zeno-stop.sh');
      terminal.show();
      setTimeout(() => teamProvider.refresh(), 5000);
    }),
    vscode.commands.registerCommand('zenoAdmin.teamLogs', () => {
      const terminal = vscode.window.createTerminal('Team Logs');
      terminal.sendText('tail -f scripts/team.log');
      terminal.show();
    }),
    vscode.commands.registerCommand('zenoAdmin.teamStatus', async () => {
      try {
        const status = await team.getTeamStatus();
        const working = status.workers.filter(w => w.state === 'working');
        const idle = status.workers.filter(w => w.state === 'idle');
        const msg = `Team: ${working.length} working, ${idle.length} idle | Uptime: ${Math.floor(status.uptime / 60)}m`;
        if (working.length > 0) {
          const issues = working.map(w => `#${w.issue}`).join(', ');
          vscode.window.showInformationMessage(`${msg} | Working on: ${issues}`);
        } else {
          vscode.window.showInformationMessage(msg);
        }
      } catch {
        vscode.window.showWarningMessage('Zeno Team is offline. Run scripts/zeno-start.sh to start.');
      }
    }),
    vscode.commands.registerCommand('zenoAdmin.teamOpenIssues', () => {
      vscode.env.openExternal(vscode.Uri.parse('https://github.com/EpitechAfrik/Zeno/issues?q=is:open+label:bug,feature'));
    }),
    vscode.commands.registerCommand('zenoAdmin.teamOpenPRs', () => {
      vscode.env.openExternal(vscode.Uri.parse('https://github.com/EpitechAfrik/Zeno/pulls'));
    }),
    vscode.commands.registerCommand('zenoAdmin.quickBugReport', async () => {
      const description = await vscode.window.showInputBox({
        prompt: 'Describe the bug',
        placeHolder: 'What went wrong?',
      });
      if (!description) return;
      try {
        const result = await team.sendReport({
          type: 'bug',
          url: 'vscode',
          description,
          screenshot: null,
          timestamp: new Date().toISOString(),
        });
        if (result.success) {
          vscode.window.showInformationMessage('Bug report sent to team!');
        } else {
          vscode.window.showErrorMessage(`Failed: ${result.error}`);
        }
      } catch {
        vscode.window.showWarningMessage('Team offline. Start with scripts/zeno-start.sh');
      }
    }),
    vscode.commands.registerCommand('zenoAdmin.quickFeatureRequest', async () => {
      const description = await vscode.window.showInputBox({
        prompt: 'Describe the feature',
        placeHolder: "I'd like to be able to...",
      });
      if (!description) return;
      try {
        const result = await team.sendReport({
          type: 'feature',
          url: 'vscode',
          description,
          screenshot: null,
          timestamp: new Date().toISOString(),
        });
        if (result.success) {
          vscode.window.showInformationMessage('Feature request sent to team!');
        } else {
          vscode.window.showErrorMessage(`Failed: ${result.error}`);
        }
      } catch {
        vscode.window.showWarningMessage('Team offline. Start with scripts/zeno-start.sh');
      }
    }),

    // Quick actions
    vscode.commands.registerCommand('zenoAdmin.runAction', (shellCommand: string, label: string) => {
      // Handle URL actions (open in browser instead of terminal)
      if (shellCommand.startsWith('__open_url:')) {
        const url = shellCommand.slice('__open_url:'.length);
        vscode.env.openExternal(vscode.Uri.parse(url));
        return;
      }
      const terminal = vscode.window.createTerminal(label);
      terminal.sendText(shellCommand);
      terminal.show();
    })
  );

  // --- Auto-refresh ---
  const interval = vscode.workspace
    .getConfiguration('zenoAdmin')
    .get<number>('refresh.interval', 10000);

  if (interval > 0) {
    refreshInterval = setInterval(() => {
      servicesProvider.refresh();
      teamProvider.refresh();
    }, interval);
  }

  // Watch for config changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('zenoAdmin.refresh.interval')) {
        if (refreshInterval) clearInterval(refreshInterval);
        const newInterval = vscode.workspace
          .getConfiguration('zenoAdmin')
          .get<number>('refresh.interval', 10000);
        if (newInterval > 0) {
          refreshInterval = setInterval(() => {
            servicesProvider.refresh();
          }, newInterval);
        }
      }
      if (e.affectsConfiguration('zenoAdmin.mongo')) {
        mongo.disconnect().then(() => mongoProvider.refresh());
      }
      if (e.affectsConfiguration('zenoAdmin.redis')) {
        redis.disconnect().then(() => redisProvider.refresh());
      }
    })
  );

  vscode.window.showInformationMessage('Zeno Admin activated');
}

export function deactivate(): void {
  if (refreshInterval) clearInterval(refreshInterval);
  mongo.disconnect();
  redis.disconnect();
}
