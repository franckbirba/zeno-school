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
exports.getContainers = getContainers;
exports.viewServiceLogs = viewServiceLogs;
exports.restartService = restartService;
exports.shellIntoService = shellIntoService;
const child_process_1 = require("child_process");
const vscode = __importStar(require("vscode"));
/**
 * Get status of all Docker Compose services.
 * Runs `docker compose -f docker-compose.dev.yml ps` in the workspace root.
 */
function getContainers() {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot) {
        return Promise.resolve([]);
    }
    return new Promise((resolve) => {
        (0, child_process_1.exec)('docker compose -f docker-compose.dev.yml ps --format json', { cwd: workspaceRoot }, (error, stdout) => {
            if (error || !stdout.trim()) {
                resolve([]);
                return;
            }
            try {
                // docker compose -f docker-compose.dev.yml ps --format json outputs one JSON object per line
                const containers = stdout
                    .trim()
                    .split('\n')
                    .filter((line) => line.trim())
                    .map((line) => {
                    const obj = JSON.parse(line);
                    return {
                        name: obj.Service || obj.Name || 'unknown',
                        status: obj.Status || 'unknown',
                        state: parseState(obj.State || obj.Status || ''),
                        ports: obj.Ports || '',
                    };
                });
                resolve(containers);
            }
            catch {
                resolve([]);
            }
        });
    });
}
function parseState(raw) {
    const lower = raw.toLowerCase();
    if (lower.includes('running') || lower.includes('up'))
        return 'running';
    if (lower.includes('exited') || lower.includes('exit'))
        return 'exited';
    if (lower.includes('paused'))
        return 'paused';
    return 'unknown';
}
/**
 * View logs for a specific Docker Compose service in a VS Code terminal.
 */
function viewServiceLogs(serviceName) {
    const terminal = vscode.window.createTerminal(`Logs: ${serviceName}`);
    terminal.sendText(`docker compose -f docker-compose.dev.yml logs -f --tail=100 ${serviceName}`);
    terminal.show();
}
/**
 * Restart a specific Docker Compose service.
 */
function restartService(serviceName) {
    const terminal = vscode.window.createTerminal(`Restart: ${serviceName}`);
    terminal.sendText(`docker compose -f docker-compose.dev.yml restart ${serviceName}`);
    terminal.show();
}
/**
 * Open an interactive shell inside a running Docker Compose service.
 */
function shellIntoService(serviceName) {
    const terminal = vscode.window.createTerminal(`Shell: ${serviceName}`);
    // Try sh (Alpine-based images don't have bash)
    terminal.sendText(`docker compose -f docker-compose.dev.yml exec ${serviceName} sh -c "if command -v bash >/dev/null 2>&1; then bash; else sh; fi"`);
    terminal.show();
}
//# sourceMappingURL=docker.js.map