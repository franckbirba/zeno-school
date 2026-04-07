import * as vscode from 'vscode';
import { getContainers, ContainerInfo } from '../utils/docker';

export class ServicesProvider implements vscode.TreeDataProvider<ServiceItem> {
  private _onDidChange = new vscode.EventEmitter<ServiceItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire(undefined);
  }

  getTreeItem(element: ServiceItem): vscode.TreeItem {
    return element;
  }

  async getChildren(): Promise<ServiceItem[]> {
    try {
      const containers = await getContainers();
      if (containers.length === 0) {
        return [new ServiceItem('No services found', '', 'unknown', 'Run "make up" to start the stack')];
      }
      return containers.map(
        (c) => new ServiceItem(c.name, c.status, c.state, c.ports)
      );
    } catch {
      return [new ServiceItem('Error fetching services', '', 'unknown', 'Is Docker running?')];
    }
  }
}

/** Map docker-compose service names to their web interface URLs */
const SERVICE_URLS: Record<string, string> = {
  'epitech-app': 'http://localhost',
  'frontend': 'http://localhost',
  'traefik': 'http://localhost/services/traefik',
  'minio': 'http://localhost:9001',
  'docuseal': 'http://localhost:3001',
  'dozzle': 'http://localhost/services/dozzle',
  'permify': 'http://localhost:3476',
};

export class ServiceItem extends vscode.TreeItem {
  public readonly webUrl: string | undefined;

  constructor(
    public readonly serviceName: string,
    public readonly status: string,
    public readonly state: ContainerInfo['state'],
    public readonly ports: string
  ) {
    super(serviceName, vscode.TreeItemCollapsibleState.None);

    const stateIcon: Record<string, string> = {
      running: 'pass',
      exited: 'error',
      paused: 'warning',
      unknown: 'question',
    };

    this.iconPath = new vscode.ThemeIcon(
      stateIcon[state] || 'question',
      state === 'running'
        ? new vscode.ThemeColor('testing.iconPassed')
        : state === 'exited'
          ? new vscode.ThemeColor('testing.iconFailed')
          : undefined
    );

    this.webUrl = SERVICE_URLS[serviceName];
    this.description = status;
    this.tooltip = `${serviceName}\nStatus: ${status}\nPorts: ${ports || 'none'}${this.webUrl ? '\nURL: ' + this.webUrl : ''}`;
    // Use different contextValue so "Open in Browser" only shows for services with a URL
    this.contextValue = this.webUrl ? 'serviceWithUrl' : 'service';
  }
}
