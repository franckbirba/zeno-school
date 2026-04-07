"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MongoItem = exports.MongoProvider = void 0;
const vscode = __importStar(require("vscode"));
const mongo = __importStar(require("../utils/mongo"));
class MongoProvider {
    constructor() {
        this._onDidChange = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChange.event;
    }
    refresh() {
        this._onDidChange.fire(undefined);
    }
    getTreeItem(element) {
        return element;
    }
    async getChildren(element) {
        // Root level: list collections
        if (!element) {
            try {
                const collections = await mongo.listCollections();
                if (collections.length === 0) {
                    return [MongoItem.message('No collections found')];
                }
                return collections.map((c) => new MongoItem(c.name, `(${c.count})`, 'collection', vscode.TreeItemCollapsibleState.Collapsed));
            }
            catch (err) {
                return [MongoItem.message(`Connection failed: ${err.message || err}`)];
            }
        }
        // Collection level: list documents
        if (element.itemType === 'collection') {
            try {
                const docs = await mongo.getDocuments(element.label);
                if (docs.length === 0) {
                    return [MongoItem.message('Empty collection')];
                }
                return docs.map((doc) => {
                    const id = String(doc._id);
                    const preview = doc.name || doc.title || doc.email || doc.label || id;
                    const item = new MongoItem(String(preview), id, 'document', vscode.TreeItemCollapsibleState.None);
                    item.command = {
                        command: 'zenoAdmin.previewDocument',
                        title: 'Preview',
                        arguments: [element.label, id],
                    };
                    return item;
                });
            }
            catch (err) {
                return [MongoItem.message(`Error: ${err.message || err}`)];
            }
        }
        return [];
    }
}
exports.MongoProvider = MongoProvider;
class MongoItem extends vscode.TreeItem {
    constructor(label, description, itemType, collapsibleState) {
        super(label, collapsibleState);
        this.itemType = itemType;
        this.description = description;
        this.contextValue = itemType;
        if (itemType === 'collection') {
            this.iconPath = new vscode.ThemeIcon('database');
        }
        else if (itemType === 'document') {
            this.iconPath = new vscode.ThemeIcon('file-code');
        }
        else {
            this.iconPath = new vscode.ThemeIcon('info');
        }
    }
    static message(text) {
        return new MongoItem(text, '', 'message', vscode.TreeItemCollapsibleState.None);
    }
}
exports.MongoItem = MongoItem;
//# sourceMappingURL=mongoProvider.js.map