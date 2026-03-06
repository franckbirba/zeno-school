import * as vscode from 'vscode';
import * as mongo from '../utils/mongo';

export class MongoProvider implements vscode.TreeDataProvider<MongoItem> {
  private _onDidChange = new vscode.EventEmitter<MongoItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire(undefined);
  }

  getTreeItem(element: MongoItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: MongoItem): Promise<MongoItem[]> {
    // Root level: list collections
    if (!element) {
      try {
        const collections = await mongo.listCollections();
        if (collections.length === 0) {
          return [MongoItem.message('No collections found')];
        }
        return collections.map(
          (c) => new MongoItem(c.name, `(${c.count})`, 'collection', vscode.TreeItemCollapsibleState.Collapsed)
        );
      } catch (err: any) {
        return [MongoItem.message(`Connection failed: ${err.message || err}`)];
      }
    }

    // Collection level: list documents
    if (element.itemType === 'collection') {
      try {
        const docs = await mongo.getDocuments(element.label as string);
        if (docs.length === 0) {
          return [MongoItem.message('Empty collection')];
        }
        return docs.map((doc) => {
          const id = String(doc._id);
          const preview = doc.name || doc.title || doc.email || doc.label || id;
          const item = new MongoItem(
            String(preview),
            id,
            'document',
            vscode.TreeItemCollapsibleState.None
          );
          item.command = {
            command: 'zenoAdmin.previewDocument',
            title: 'Preview',
            arguments: [element.label, id],
          };
          return item;
        });
      } catch (err: any) {
        return [MongoItem.message(`Error: ${err.message || err}`)];
      }
    }

    return [];
  }
}

export class MongoItem extends vscode.TreeItem {
  constructor(
    label: string,
    description: string,
    public readonly itemType: 'collection' | 'document' | 'message',
    collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(label, collapsibleState);
    this.description = description;
    this.contextValue = itemType;

    if (itemType === 'collection') {
      this.iconPath = new vscode.ThemeIcon('database');
    } else if (itemType === 'document') {
      this.iconPath = new vscode.ThemeIcon('file-code');
    } else {
      this.iconPath = new vscode.ThemeIcon('info');
    }
  }

  static message(text: string): MongoItem {
    return new MongoItem(text, '', 'message', vscode.TreeItemCollapsibleState.None);
  }
}
