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
exports.RedisItem = exports.RedisProvider = void 0;
const vscode = __importStar(require("vscode"));
const redis = __importStar(require("../utils/redis"));
class RedisProvider {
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
    async getChildren() {
        // Check if Redis is enabled in settings (disabled by default)
        const enabled = vscode.workspace
            .getConfiguration('zenoAdmin')
            .get('redis.enabled', false);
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
        }
        catch (err) {
            return [RedisItem.message(`Connection failed: ${err.message || err}`)];
        }
    }
}
exports.RedisProvider = RedisProvider;
class RedisItem extends vscode.TreeItem {
    constructor(label, description, itemType) {
        super(label, vscode.TreeItemCollapsibleState.None);
        this.itemType = itemType;
        this.description = description;
        this.contextValue = itemType;
        if (itemType === 'redisKey') {
            this.iconPath = new vscode.ThemeIcon('key');
            this.command = {
                command: 'zenoAdmin.previewRedisKey',
                title: 'Preview Value',
                arguments: [label],
            };
        }
        else {
            this.iconPath = new vscode.ThemeIcon('info');
        }
    }
    static message(text) {
        return new RedisItem(text, '', 'message');
    }
}
exports.RedisItem = RedisItem;
//# sourceMappingURL=redisProvider.js.map