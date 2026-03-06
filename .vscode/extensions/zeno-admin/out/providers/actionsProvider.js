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
exports.ActionItem = exports.ActionsProvider = void 0;
const vscode = __importStar(require("vscode"));
const ACTIONS = [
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
class ActionsProvider {
    constructor() {
        this._onDidChange = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChange.event;
    }
    getTreeItem(element) {
        return element;
    }
    getChildren(element) {
        // Root: show groups
        if (!element) {
            const groups = [...new Set(ACTIONS.map((a) => a.group))];
            return groups.map((g) => new ActionItem(g, '', 'group', vscode.TreeItemCollapsibleState.Expanded));
        }
        // Group: show actions
        if (element.itemType === 'group') {
            return ACTIONS.filter((a) => a.group === element.label).map((a) => new ActionItem(a.label, a.command, 'action', vscode.TreeItemCollapsibleState.None, a.icon));
        }
        return [];
    }
}
exports.ActionsProvider = ActionsProvider;
class ActionItem extends vscode.TreeItem {
    constructor(label, shellCommand, itemType, collapsibleState, icon) {
        super(label, collapsibleState);
        this.shellCommand = shellCommand;
        this.itemType = itemType;
        this.contextValue = itemType;
        if (itemType === 'group') {
            this.iconPath = new vscode.ThemeIcon('folder');
        }
        else if (icon) {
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
exports.ActionItem = ActionItem;
//# sourceMappingURL=actionsProvider.js.map