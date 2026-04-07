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
exports.TeamItem = exports.TeamProvider = void 0;
const vscode = __importStar(require("vscode"));
const team_1 = require("../utils/team");
class TeamProvider {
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
        if (element)
            return [];
        try {
            const status = await (0, team_1.getTeamStatus)();
            const items = [];
            // Status header
            const uptime = Math.floor(status.uptime / 60);
            items.push(new TeamItem(`Orchestrator — ${uptime}m uptime`, 'online', `http://localhost:3333 | ${status.workers.length} workers`, 'server'));
            // Separator
            items.push(new TeamItem('Workers', 'header', '', 'organization'));
            // Workers
            for (const w of status.workers) {
                const stateLabel = w.state === 'working'
                    ? `#${w.issue} in progress`
                    : w.state === 'recycling'
                        ? 'grabbing next issue...'
                        : 'polling for issues';
                items.push(new TeamItem(`Worker ${w.id}`, w.state, stateLabel, w.state === 'working' ? 'debug-start' : w.state === 'recycling' ? 'sync' : 'clock'));
            }
            return items;
        }
        catch {
            return [new TeamItem('Team offline', 'offline', 'Run scripts/zeno-start.sh to start', 'warning')];
        }
    }
}
exports.TeamProvider = TeamProvider;
class TeamItem extends vscode.TreeItem {
    constructor(label, state, description, icon) {
        super(label, vscode.TreeItemCollapsibleState.None);
        this.state = state;
        const stateColors = {
            online: 'testing.iconPassed',
            working: 'testing.iconPassed',
            recycling: 'debugIcon.startForeground',
            idle: 'testing.iconSkipped',
            offline: 'testing.iconFailed',
            header: 'descriptionForeground',
        };
        this.iconPath = new vscode.ThemeIcon(icon, stateColors[state] ? new vscode.ThemeColor(stateColors[state]) : undefined);
        this.description = description;
        this.contextValue = state === 'header' ? 'teamHeader' : 'teamItem';
    }
}
exports.TeamItem = TeamItem;
//# sourceMappingURL=teamProvider.js.map