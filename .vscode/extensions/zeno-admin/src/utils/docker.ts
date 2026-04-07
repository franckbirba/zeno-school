import { exec } from 'child_process';
import * as vscode from 'vscode';

export interface ContainerInfo {
  name: string;
  status: string;
  state: 'running' | 'exited' | 'paused' | 'unknown';
  ports: string;
}

/**
 * Get status of all Docker Compose services.
 * Runs `docker compose -f docker-compose.dev.yml ps` in the workspace root.
 */
export function getContainers(): Promise<ContainerInfo[]> {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  if (!workspaceRoot) {
    return Promise.resolve([]);
  }

  return new Promise((resolve) => {
    exec(
      'docker compose -f docker-compose.dev.yml ps --format json',
      { cwd: workspaceRoot },
      (error, stdout) => {
        if (error || !stdout.trim()) {
          resolve([]);
          return;
        }

        try {
          // docker compose -f docker-compose.dev.yml ps --format json outputs one JSON object per line
          const containers: ContainerInfo[] = stdout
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
        } catch {
          resolve([]);
        }
      }
    );
  });
}

function parseState(raw: string): ContainerInfo['state'] {
  const lower = raw.toLowerCase();
  if (lower.includes('running') || lower.includes('up')) return 'running';
  if (lower.includes('exited') || lower.includes('exit')) return 'exited';
  if (lower.includes('paused')) return 'paused';
  return 'unknown';
}

/**
 * View logs for a specific Docker Compose service in a VS Code terminal.
 */
export function viewServiceLogs(serviceName: string): void {
  const terminal = vscode.window.createTerminal(`Logs: ${serviceName}`);
  terminal.sendText(`docker compose -f docker-compose.dev.yml logs -f --tail=100 ${serviceName}`);
  terminal.show();
}

/**
 * Restart a specific Docker Compose service.
 */
export function restartService(serviceName: string): void {
  const terminal = vscode.window.createTerminal(`Restart: ${serviceName}`);
  terminal.sendText(`docker compose -f docker-compose.dev.yml restart ${serviceName}`);
  terminal.show();
}

/**
 * Open an interactive shell inside a running Docker Compose service.
 */
export function shellIntoService(serviceName: string): void {
  const terminal = vscode.window.createTerminal(`Shell: ${serviceName}`);
  // Try sh (Alpine-based images don't have bash)
  terminal.sendText(`docker compose -f docker-compose.dev.yml exec ${serviceName} sh -c "if command -v bash >/dev/null 2>&1; then bash; else sh; fi"`);
  terminal.show();
}
