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
exports.ServiceItem = exports.ServicesProvider = void 0;
const vscode = __importStar(require("vscode"));
const docker_1 = require("../utils/docker");
class ServicesProvider {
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
        try {
            const containers = await (0, docker_1.getContainers)();
            if (containers.length === 0) {
                return [new ServiceItem('No services found', '', 'unknown', 'Run "make up" to start the stack')];
            }
            return containers.map((c) => new ServiceItem(c.name, c.status, c.state, c.ports));
        }
        catch {
            return [new ServiceItem('Error fetching services', '', 'unknown', 'Is Docker running?')];
        }
    }
}
exports.ServicesProvider = ServicesProvider;
/** Map docker-compose service names to their web interface URLs */
const SERVICE_URLS = {
    'epitech-app': 'http://localhost',
    'frontend': 'http://localhost',
    'traefik': 'http://localhost/services/traefik',
    'minio': 'http://localhost:9001',
    'docuseal': 'http://localhost:3001',
    'dozzle': 'http://localhost/services/dozzle',
    'permify': 'http://localhost:3476',
};
class ServiceItem extends vscode.TreeItem {
    constructor(serviceName, status, state, ports) {
        super(serviceName, vscode.TreeItemCollapsibleState.None);
        this.serviceName = serviceName;
        this.status = status;
        this.state = state;
        this.ports = ports;
        const stateIcon = {
            running: 'pass',
            exited: 'error',
            paused: 'warning',
            unknown: 'question',
        };
        this.iconPath = new vscode.ThemeIcon(stateIcon[state] || 'question', state === 'running'
            ? new vscode.ThemeColor('testing.iconPassed')
            : state === 'exited'
                ? new vscode.ThemeColor('testing.iconFailed')
                : undefined);
        this.webUrl = SERVICE_URLS[serviceName];
        this.description = status;
        this.tooltip = `${serviceName}\nStatus: ${status}\nPorts: ${ports || 'none'}${this.webUrl ? '\nURL: ' + this.webUrl : ''}`;
        // Use different contextValue so "Open in Browser" only shows for services with a URL
        this.contextValue = this.webUrl ? 'serviceWithUrl' : 'service';
    }
}
exports.ServiceItem = ServiceItem;
//# sourceMappingURL=servicesProvider.js.map