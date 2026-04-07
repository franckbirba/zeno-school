import * as vscode from 'vscode';
import { getTeamStatus, TeamWorker, TeamStatus } from '../utils/team';

export class TeamProvider implements vscode.TreeDataProvider<TeamItem> {
  private _onDidChange = new vscode.EventEmitter<TeamItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire(undefined);
  }

  getTreeItem(element: TeamItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TeamItem): Promise<TeamItem[]> {
    if (element) return [];

    try {
      const status = await getTeamStatus();

      const items: TeamItem[] = [];

      // Status header
      const uptime = Math.floor(status.uptime / 60);
      items.push(new TeamItem(
        `Orchestrator — ${uptime}m uptime`,
        'online',
        `http://localhost:3333 | ${status.workers.length} workers`,
        'server'
      ));

      // Separator
      items.push(new TeamItem('Workers', 'header', '', 'organization'));

      // Workers
      for (const w of status.workers) {
        const stateLabel = w.state === 'working'
          ? `#${w.issue} in progress`
          : w.state === 'recycling'
            ? 'grabbing next issue...'
            : 'polling for issues';

        items.push(new TeamItem(
          `Worker ${w.id}`,
          w.state,
          stateLabel,
          w.state === 'working' ? 'debug-start' : w.state === 'recycling' ? 'sync' : 'clock'
        ));
      }

      return items;
    } catch {
      return [new TeamItem(
        'Team offline',
        'offline',
        'Run scripts/zeno-start.sh to start',
        'warning'
      )];
    }
  }
}

type TeamState = 'online' | 'offline' | 'idle' | 'working' | 'recycling' | 'header';

export class TeamItem extends vscode.TreeItem {
  constructor(
    label: string,
    public readonly state: TeamState,
    description: string,
    icon: string
  ) {
    super(label, vscode.TreeItemCollapsibleState.None);

    const stateColors: Record<string, string> = {
      online: 'testing.iconPassed',
      working: 'testing.iconPassed',
      recycling: 'debugIcon.startForeground',
      idle: 'testing.iconSkipped',
      offline: 'testing.iconFailed',
      header: 'descriptionForeground',
    };

    this.iconPath = new vscode.ThemeIcon(
      icon,
      stateColors[state] ? new vscode.ThemeColor(stateColors[state]) : undefined
    );
    this.description = description;
    this.contextValue = state === 'header' ? 'teamHeader' : 'teamItem';
  }
}
