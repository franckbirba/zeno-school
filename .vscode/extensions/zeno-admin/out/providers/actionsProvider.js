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
    { label: 'Start Landing Page', command: 'cd landing && npm run dev', icon: 'globe', group: 'Development' },
    { label: 'Build Production', command: 'npm run build', icon: 'package', group: 'Development' },
    { label: 'Build Landing Page', command: 'cd landing && npm run build', icon: 'package', group: 'Development' },
    { label: 'Rebuild Frontend', command: 'docker compose up -d --build epitech-app', icon: 'refresh', group: 'Development' },
    { label: 'Lint', command: 'npm run lint', icon: 'checklist', group: 'Development' },
    { label: 'Generate OpenAPI', command: 'cd server && npm run openapi:generate', icon: 'book', group: 'Development' },
    // Deploy
    { label: 'Pre-flight & Push', command: 'echo "🔧 Generating OpenAPI spec..." && cd server && npm run openapi:generate && cd .. && echo "🏗️  Building frontend..." && npm run build && echo "🌐 Building landing..." && cd landing && npm run build && cd .. && echo "✅ Build OK — pushing..." && git add -A && git status && echo "\\n⚠️  Review staged files above. Run: git commit -m \\"your message\\" && git push"', icon: 'rocket', group: 'Deploy' },
    { label: 'Full Deploy (commit & push)', command: 'echo "🔧 [1/5] Generating OpenAPI spec..." && cd server && npm run openapi:generate && cd .. && echo "🏗️  [2/5] Building frontend..." && npm run build && echo "🌐 [3/5] Building landing..." && cd landing && npm run build && cd .. && echo "📦 [4/5] Committing..." && git add -A && git commit -m "build: pre-deploy (openapi + frontend + landing build)" && echo "🚀 [5/5] Pushing to main..." && git push origin main && echo "\\n✅ Pushed! GitHub Actions will deploy to VPS."', icon: 'cloud-upload', group: 'Deploy' },
    { label: 'Open GitHub Actions', command: '__open_url:https://github.com/EpitechAfrik/Zeno/actions', icon: 'github-action', group: 'Deploy' },
    // Database
    { label: 'Seed Reference Data', command: 'make seed-reference-data', icon: 'cloud-download', group: 'Database' },
    { label: 'Backup MongoDB', command: 'make backup-mongo', icon: 'save-all', group: 'Database' },
    { label: 'Restore MongoDB', command: 'make restore-mongo', icon: 'history', group: 'Database' },
    { label: 'Mongo Shell', command: 'make shell-mongo', icon: 'terminal-bash', group: 'Database' },
    // Testing
    { label: 'Run API Tests', command: 'cd server && npm run test', icon: 'beaker', group: 'Testing' },
    { label: 'Run API Tests (Watch)', command: 'cd server && npm run test:watch', icon: 'eye', group: 'Testing' },
    { label: 'Run API Tests (Coverage)', command: 'cd server && npm run test:coverage', icon: 'graph', group: 'Testing' },
    { label: 'Run UI Tests', command: 'npm run test', icon: 'beaker', group: 'Testing' },
    { label: 'Run UI Tests (Watch)', command: 'npm run test:watch', icon: 'eye', group: 'Testing' },
    // Landing Page
    { label: 'Open Landing Page', command: '__open_url:http://localhost:4321', icon: 'globe', group: 'Landing Page' },
    { label: 'Open Tech Page', command: '__open_url:http://localhost:4321/tech', icon: 'code', group: 'Landing Page' },
    { label: 'Open Dev Onboarding', command: '__open_url:http://localhost:4321/onboarding-dev.html', icon: 'book', group: 'Landing Page' },
    { label: 'Open Admin App', command: '__open_url:http://localhost:5173/app/', icon: 'browser', group: 'Landing Page' },
    { label: 'Open Unified (Traefik)', command: '__open_url:http://localhost', icon: 'link', group: 'Landing Page' },
    // Health & Monitoring
    { label: 'Health Check', command: 'make health', icon: 'heart', group: 'Monitoring' },
    { label: 'Open Dozzle (Logs)', command: '__open_url:http://localhost/services/dozzle', icon: 'globe', group: 'Monitoring' },
    // Claude AI
    { label: '✨ New Module', command: 'claude /new-module', icon: 'add', group: 'Claude AI' },
    { label: '🐛 Debug Module', command: 'claude /debug-module', icon: 'debug', group: 'Claude AI' },
    { label: '📚 Update Docs', command: 'claude /update-docs', icon: 'book', group: 'Claude AI' },
    { label: '📊 Team Status', command: 'claude /team status', icon: 'organization', group: 'Claude AI' },
    { label: '🔍 Code Review', command: 'claude /qa review', icon: 'eye', group: 'Claude AI' },
    // AI Team
    { label: 'Start Team', command: 'scripts/zeno-start.sh', icon: 'play', group: 'AI Team' },
    { label: 'Stop Team', command: 'scripts/zeno-stop.sh', icon: 'debug-stop', group: 'AI Team' },
    { label: 'Attach tmux', command: 'tmux attach -t zeno', icon: 'terminal', group: 'AI Team' },
    { label: 'Team Logs', command: 'tail -f scripts/team.log', icon: 'output', group: 'AI Team' },
    { label: 'Worker Status', command: 'curl -s http://localhost:3333/status | jq .', icon: 'info', group: 'AI Team' },
    { label: 'Open Issues', command: '__open_url:https://github.com/EpitechAfrik/Zeno/issues?q=is:open+label:bug,feature', icon: 'issues', group: 'AI Team' },
    { label: 'Open PRs', command: '__open_url:https://github.com/EpitechAfrik/Zeno/pulls', icon: 'git-pull-request', group: 'AI Team' },
    { label: 'GitHub Labels Setup', command: 'bash scripts/setup-github-labels.sh', icon: 'tag', group: 'AI Team' },
    // Demo
    { label: 'Start Demo (3 windows)', command: 'scripts/demo-start.sh', icon: 'play-circle', group: 'Demo' },
    { label: 'Seed Demo Data', command: 'cd server && node src/scripts/seed-demo.js', icon: 'cloud-download', group: 'Demo' },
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