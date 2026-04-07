import * as http from 'node:http';

export interface TeamWorker {
  id: number;
  state: 'idle' | 'working' | 'recycling';
  issue: number | null;
}

export interface TeamStatus {
  workers: TeamWorker[];
  uptime: number;
}

const ORCHESTRATOR_URL = 'http://127.0.0.1:3333';

/**
 * Fetch team status from the orchestrator HTTP server.
 * Throws if the orchestrator is not running.
 */
export function getTeamStatus(): Promise<TeamStatus> {
  return new Promise((resolve, reject) => {
    const req = http.get(`${ORCHESTRATOR_URL}/status`, { timeout: 3000 }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch {
          reject(new Error('Invalid JSON from orchestrator'));
        }
      });
    });
    req.on('error', () => reject(new Error('Orchestrator not reachable')));
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

/**
 * Send a report payload to the orchestrator.
 */
export function sendReport(payload: Record<string, unknown>): Promise<{ success: boolean; output?: string; error?: string }> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = http.request(`${ORCHESTRATOR_URL}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      timeout: 120000,
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch {
          reject(new Error('Invalid response'));
        }
      });
    });
    req.on('error', (err) => reject(err));
    req.write(data);
    req.end();
  });
}
