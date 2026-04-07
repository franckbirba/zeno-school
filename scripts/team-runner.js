#!/usr/bin/env node

/**
 * Zeno Team Runner — Orchestrator
 *
 * 1. HTTP server on :3333 receives devtool reports
 * 2. Spawns Claude /pm to format reports into GitHub Issues
 * 3. Manages a pool of Claude CLI workers
 */

import { createServer } from 'node:http';
import { spawn, execSync } from 'node:child_process';
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

// Load config
const config = JSON.parse(readFileSync(resolve(__dirname, 'team-config.json'), 'utf-8'));
const LOG_FILE = resolve(ROOT, config.logFile);

// ─── Logging ────────────────────────────────────────────
function log(source, message) {
  const line = `[${new Date().toISOString()}] [${source}] ${message}`;
  console.log(line);
  try { appendFileSync(LOG_FILE, line + '\n'); } catch { /* ignore */ }
}

// ─── Report Handler ─────────────────────────────────────
async function handleReport(payload) {
  log('pm', `Received ${payload.type} report: ${payload.description?.slice(0, 80)}`);

  // Save screenshot to temp file if present
  let screenshotPath = null;
  if (payload.screenshot) {
    const tmpDir = resolve(ROOT, config.worktreeDir, '.tmp');
    mkdirSync(tmpDir, { recursive: true });
    screenshotPath = resolve(tmpDir, `screenshot-${Date.now()}.jpg`);
    const base64Data = payload.screenshot.replace(/^data:image\/\w+;base64,/, '');
    writeFileSync(screenshotPath, Buffer.from(base64Data, 'base64'));
  }

  // Build prompt for /pm
  const reportJson = JSON.stringify({ ...payload, screenshot: screenshotPath ? '[saved to file]' : null }, null, 2);
  const pmPrompt = `You are the PM. Format this devtool report into a GitHub Issue using gh CLI.

Report payload:
${reportJson}

${screenshotPath ? `Screenshot saved at: ${screenshotPath}` : 'No screenshot.'}

Instructions:
1. Create a GitHub Issue on repo ${config.repo}
2. For bugs: title "Bug: <summary>", labels: ${config.labels.bug},priority-<level>. Include repro steps, error context, component path, screenshot.
3. For features: title "Feature: <summary>", labels: ${config.labels.feature}. Include description, acceptance criteria, screenshot.
4. Use: gh issue create --repo ${config.repo} --title "..." --body "..." --label "..."
5. If screenshot exists, mention it in the body (upload manually or reference path).
6. Print the issue URL at the end.`;

  try {
    const result = execSync(`claude --print "${pmPrompt.replace(/"/g, '\\"')}"`, {
      cwd: ROOT,
      timeout: 120000,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
    });
    log('pm', `Issue created: ${result.trim().split('\n').pop()}`);
    return { success: true, output: result.trim() };
  } catch (err) {
    log('pm', `Error creating issue: ${err.message}`);
    return { success: false, error: err.message };
  }
}

// ─── HTTP Server ────────────────────────────────────────
const server = createServer(async (req, res) => {
  // CORS for local dev
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/report') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body);
        const result = await handleReport(payload);
        res.writeHead(result.success ? 200 : 500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Invalid JSON' }));
      }
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      workers: workers.map((w) => ({ id: w.id, state: w.state, issue: w.currentIssue })),
      uptime: process.uptime(),
    }));
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

// ─── Worker Pool ────────────────────────────────────────
const workers = [];

class Worker {
  constructor(id) {
    this.id = id;
    this.state = 'idle'; // idle | working | recycling
    this.currentIssue = null;
    this.process = null;
    this._pollTimeout = null;
  }

  async start() {
    log(`worker-${this.id}`, 'Starting...');
    this._poll();
  }

  async _poll() {
    if (this.state === 'working') return;

    try {
      const issue = this._findUnassignedIssue();
      if (issue) {
        await this._claimAndWork(issue);
      } else {
        this.state = 'idle';
        log(`worker-${this.id}`, `No issues found. Sleeping ${config.pollIntervalSeconds}s...`);
        this._pollTimeout = setTimeout(() => this._poll(), config.pollIntervalSeconds * 1000);
      }
    } catch (err) {
      log(`worker-${this.id}`, `Poll error: ${err.message}`);
      this._pollTimeout = setTimeout(() => this._poll(), config.pollIntervalSeconds * 1000);
    }
  }

  _findUnassignedIssue() {
    try {
      // Query issues with EITHER bug OR feature label using --search with OR logic
      // gh issue list --label uses AND logic, so we use --search instead
      const result = execSync(
        `gh issue list --repo ${config.repo} --state open --search "label:${config.labels.bug},${config.labels.feature}" --json number,title,labels --limit 20`,
        { encoding: 'utf-8', timeout: 30000 }
      );
      const issues = JSON.parse(result);
      // Filter out issues already in-progress, done, or escalated
      const blocked = [config.labels.inProgress, config.labels.done, config.labels.escalated];
      const available = issues.filter((issue) => {
        const labelNames = issue.labels.map((l) => l.name);
        return !blocked.some((b) => labelNames.includes(b));
      });
      return available[0] || null;
    } catch {
      return null;
    }
  }

  async _claimAndWork(issue) {
    this.state = 'working';
    this.currentIssue = issue.number;
    log(`worker-${this.id}`, `Claiming issue #${issue.number}: ${issue.title}`);

    // Claim: add in-progress label
    try {
      execSync(
        `gh issue edit ${issue.number} --repo ${config.repo} --add-label "${config.labels.inProgress}"`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch (err) {
      log(`worker-${this.id}`, `Failed to claim issue #${issue.number}: ${err.message}`);
      this.state = 'idle';
      this.currentIssue = null;
      this._pollTimeout = setTimeout(() => this._poll(), 10000);
      return;
    }

    // Get attempt count from issue comments
    let attempts = this._getAttemptCount(issue.number);

    // Create git worktree
    const worktreeDir = resolve(ROOT, config.worktreeDir, `worker-${this.id}`);
    const branchName = `issue-${issue.number}`;
    try {
      if (existsSync(worktreeDir)) {
        execSync(`git worktree remove "${worktreeDir}" --force`, { cwd: ROOT, encoding: 'utf-8' });
      }
      execSync(`git worktree add "${worktreeDir}" -b ${branchName} main`, { cwd: ROOT, encoding: 'utf-8' });
    } catch (err) {
      // Branch might already exist
      try {
        execSync(`git worktree add "${worktreeDir}" ${branchName}`, { cwd: ROOT, encoding: 'utf-8' });
      } catch {
        log(`worker-${this.id}`, `Worktree setup failed: ${err.message}`);
        this._releaseIssue(issue.number);
        this.state = 'idle';
        this.currentIssue = null;
        this._pollTimeout = setTimeout(() => this._poll(), 10000);
        return;
      }
    }

    // Read full issue body
    let issueBody = '';
    try {
      issueBody = execSync(
        `gh issue view ${issue.number} --repo ${config.repo} --json title,body,labels`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch { /* use empty body */ }

    // Spawn Claude /team session
    log(`worker-${this.id}`, `Running /team on issue #${issue.number} (attempt ${attempts + 1}/${config.maxAttempts})`);
    const teamPrompt = `/team Work on GitHub issue #${issue.number}.\n\nIssue context:\n${issueBody}\n\nWorking directory: ${worktreeDir}\nBranch: ${branchName}\n\nAfter implementation, run tests. If tests pass, open a PR with "Fixes #${issue.number}" in the title.`;

    try {
      const output = execSync(`claude --print "${teamPrompt.replace(/"/g, '\\"')}"`, {
        cwd: worktreeDir,
        timeout: 600000, // 10 minute timeout per attempt
        encoding: 'utf-8',
        maxBuffer: 50 * 1024 * 1024,
      });

      // Check if a PR was opened (look for PR URL in output)
      if (output.includes('pull/') || output.includes('PR #')) {
        log(`worker-${this.id}`, `Issue #${issue.number}: PR opened successfully`);
        this._labelIssue(issue.number, config.labels.done);
      } else {
        throw new Error('No PR detected in output');
      }
    } catch (err) {
      attempts++;
      log(`worker-${this.id}`, `Issue #${issue.number}: attempt ${attempts} failed — ${err.message?.slice(0, 100)}`);
      this._setAttemptCount(issue.number, attempts);

      if (attempts >= config.maxAttempts) {
        log(`worker-${this.id}`, `Issue #${issue.number}: ESCALATING after ${attempts} attempts`);
        this._escalateIssue(issue.number, err.message);
      } else {
        // Remove in-progress so it can be retried
        this._releaseIssue(issue.number);
      }
    }

    // Cleanup worktree
    try {
      execSync(`git worktree remove "${worktreeDir}" --force`, { cwd: ROOT, encoding: 'utf-8' });
    } catch { /* ignore cleanup errors */ }

    // Recycle — immediately check for next issue
    this.state = 'recycling';
    this.currentIssue = null;
    log(`worker-${this.id}`, 'Recycling → checking for next issue...');
    this._poll();
  }

  _getAttemptCount(issueNumber) {
    try {
      const comments = execSync(
        `gh issue view ${issueNumber} --repo ${config.repo} --json comments --jq '.comments[].body'`,
        { encoding: 'utf-8', timeout: 15000 }
      );
      const match = comments.match(/<!-- zeno-attempts: (\d+) -->/);
      return match ? parseInt(match[1], 10) : 0;
    } catch {
      return 0;
    }
  }

  _setAttemptCount(issueNumber, count) {
    try {
      execSync(
        `gh issue comment ${issueNumber} --repo ${config.repo} --body "<!-- zeno-attempts: ${count} -->\nAttempt ${count}/${config.maxAttempts} failed. Retrying..."`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch { /* ignore */ }
  }

  _labelIssue(issueNumber, label) {
    try {
      execSync(
        `gh issue edit ${issueNumber} --repo ${config.repo} --add-label "${label}" --remove-label "${config.labels.inProgress}"`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch { /* ignore */ }
  }

  _releaseIssue(issueNumber) {
    try {
      execSync(
        `gh issue edit ${issueNumber} --repo ${config.repo} --remove-label "${config.labels.inProgress}"`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch { /* ignore */ }
  }

  _escalateIssue(issueNumber, errorMsg) {
    try {
      execSync(
        `gh issue edit ${issueNumber} --repo ${config.repo} --add-label "${config.labels.escalated}" --remove-label "${config.labels.inProgress}"`,
        { encoding: 'utf-8', timeout: 15000 }
      );
      execSync(
        `gh issue comment ${issueNumber} --repo ${config.repo} --body "## Escalated\n\nFailed after ${config.maxAttempts} attempts.\n\nLast error:\n\`\`\`\n${errorMsg?.slice(0, 500)}\n\`\`\`\n\n@franckbirba needs your input."`,
        { encoding: 'utf-8', timeout: 15000 }
      );
    } catch { /* ignore */ }
  }

  stop() {
    if (this._pollTimeout) clearTimeout(this._pollTimeout);
    if (this.process) this.process.kill('SIGTERM');
  }
}

// ─── Main ───────────────────────────────────────────────
function main() {
  log('orchestrator', `Starting Zeno Team Runner with ${config.workers} workers on port ${config.orchestratorPort}`);

  // Start HTTP server
  server.listen(config.orchestratorPort, '127.0.0.1', () => {
    log('orchestrator', `HTTP server listening on http://127.0.0.1:${config.orchestratorPort}`);
  });

  // Start workers
  for (let i = 1; i <= config.workers; i++) {
    const worker = new Worker(i);
    workers.push(worker);
    // Stagger worker starts by 10 seconds to avoid gh API rate limits
    setTimeout(() => worker.start(), (i - 1) * 10000);
  }

  // Graceful shutdown
  const shutdown = () => {
    log('orchestrator', 'Shutting down...');
    workers.forEach((w) => w.stop());
    server.close();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main();
