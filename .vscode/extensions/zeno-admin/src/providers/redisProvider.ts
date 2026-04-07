import * as vscode from 'vscode';
import * as redis from '../utils/redis';

export class RedisProvider implements vscode.TreeDataProvider<RedisItem> {
  private _onDidChange = new vscode.EventEmitter<RedisItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire(undefined);
  }

  getTreeItem(element: RedisItem): vscode.TreeItem {
    return element;
  }

  async getChildren(): Promise<RedisItem[]> {
    // Check if Redis is enabled in settings (disabled by default)
    const enabled = vscode.workspace
      .getConfiguration('zenoAdmin')
      .get<boolean>('redis.enabled', false);

    if (!enabled) {
      return [RedisItem.message('Redis disabled (set zenoAdmin.redis.enabled to true)')];
    }

    try {
      const keys = await redis.listKeys();
      if (keys.length === 0) {
        return [RedisItem.message('No keys found')];
      }
      return keys.map((k) => {
        const ttlText = k.ttl === -1 ? 'no expiry' : `TTL: ${k.ttl}s`;
        return new RedisItem(k.key, `${k.type} · ${ttlText}`, 'redisKey');
      });
    } catch (err: any) {
      return [RedisItem.message(`Connection failed: ${err.message || err}`)];
    }
  }
}

export class RedisItem extends vscode.TreeItem {
  constructor(
    label: string,
    description: string,
    public readonly itemType: 'redisKey' | 'message'
  ) {
    super(label, vscode.TreeItemCollapsibleState.None);
    this.description = description;
    this.contextValue = itemType;

    if (itemType === 'redisKey') {
      this.iconPath = new vscode.ThemeIcon('key');
      this.command = {
        command: 'zenoAdmin.previewRedisKey',
        title: 'Preview Value',
        arguments: [label],
      };
    } else {
      this.iconPath = new vscode.ThemeIcon('info');
    }
  }

  static message(text: string): RedisItem {
    return new RedisItem(text, '', 'message');
  }
}
