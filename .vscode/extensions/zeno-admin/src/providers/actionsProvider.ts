import * as vscode from 'vscode';

interface ActionDef {
  label: string;
  command: string;
  icon: string;
  group: string;
}

const ACTIONS: ActionDef[] = [
  // Docker
  { label: 'Start Stack', command: 'make up', icon: 'play', group: 'Docker' },
  { label: 'Stop Stack', command: 'make down', icon: 'debug-stop', group: 'Docker' },
  { label: 'Restart Stack', command: 'make restart', icon: 'debug-restart', group: 'Docker' },
  { label: 'Stack Status', command: 'make status', icon: 'dashboard', group: 'Docker' },
  { label: 'Dev Infrastructure', command: 'make dev-local', icon: 'server-environment', group: 'Docker' },

  // Development
  { label: 'Start Frontend', command: 'npm run dev', icon: 'browser', group: 'Development' },
  { label: 'Start Backend', command: 'cd server && npm run dev', icon: 'terminal', group: 'Development' },
  { label: 'Build Production', command: 'npm run build', icon: 'package', group: 'Development' },
  { label: 'Rebuild Frontend', command: 'docker compose up -d --build epitech-app', icon: 'refresh', group: 'Development' },
  { label: 'Lint', command: 'npm run lint', icon: 'checklist', group: 'Development' },

  // Database
  { label: 'Seed Reference Data', command: 'make seed-reference-data', icon: 'cloud-download', group: 'Database' },
  { label: 'Backup MongoDB', command: 'make backup-mongo', icon: 'save-all', group: 'Database' },
  { label: 'Restore MongoDB', command: 'make restore-mongo', icon: 'history', group: 'Database' },
  { label: 'Mongo Shell', command: 'make shell-mongo', icon: 'terminal-bash', group: 'Database' },

  // Health & Monitoring
  { label: 'Health Check', command: 'make health', icon: 'heart', group: 'Monitoring' },
  { label: 'Open Dozzle (Logs)', command: '__open_url:http://localhost/services/dozzle', icon: 'globe', group: 'Monitoring' },
];

export class ActionsProvider implements vscode.TreeDataProvider<ActionItem> {
  private _onDidChange = new vscode.EventEmitter<ActionItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  getTreeItem(element: ActionItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: ActionItem): ActionItem[] {
    // Root: show groups
    if (!element) {
      const groups = [...new Set(ACTIONS.map((a) => a.group))];
      return groups.map(
        (g) => new ActionItem(g, '', 'group', vscode.TreeItemCollapsibleState.Expanded)
      );
    }

    // Group: show actions
    if (element.itemType === 'group') {
      return ACTIONS.filter((a) => a.group === element.label).map(
        (a) =>
          new ActionItem(a.label, a.command, 'action', vscode.TreeItemCollapsibleState.None, a.icon)
      );
    }

    return [];
  }
}

export class ActionItem extends vscode.TreeItem {
  constructor(
    label: string,
    public readonly shellCommand: string,
    public readonly itemType: 'group' | 'action',
    collapsibleState: vscode.TreeItemCollapsibleState,
    icon?: string
  ) {
    super(label, collapsibleState);
    this.contextValue = itemType;

    if (itemType === 'group') {
      this.iconPath = new vscode.ThemeIcon('folder');
    } else if (icon) {
      this.iconPath = new vscode.ThemeIcon(icon);
      this.description = shellCommand;
      this.command = {
        command: 'zenoAdmin.runAction',
        title: 'Run',
        arguments: [shellCommand, label],
      };
    }
  }
}
