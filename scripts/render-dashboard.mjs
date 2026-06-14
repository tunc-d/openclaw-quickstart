#!/usr/bin/env node
// render-dashboard.mjs — deterministic state -> static HTML.
//
// Reads state.json + progress.md tail + `openclaw cron list`, writes a single
// self-refreshing dashboard.html into the Gateway canvas dir so it is served at:
//   http://127.0.0.1:18789/__openclaw__/canvas/quickstart/dashboard.html
//
// No LLM. Safe to run from a command-style cron every few minutes and at the end
// of every worker tick. Output is written atomically (temp + rename).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PATHS, readState, nowIso } from './lib-state.mjs';

const pexec = promisify(execFile);

// Canvas dir can be overridden if a future OpenClaw version moves it.
const CANVAS_DIR =
  process.env.OPENCLAW_CANVAS_DIR ||
  path.join(os.homedir(), '.openclaw', 'canvas', 'quickstart');
const OUT = path.join(CANVAS_DIR, 'dashboard.html');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function tail(file, maxLines) {
  try {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    return lines.slice(-maxLines).join('\n');
  } catch {
    return '(none yet)';
  }
}

async function cronList() {
  try {
    const { stdout } = await pexec('openclaw', ['cron', 'list']);
    return stdout.trim() || '(no crons)';
  } catch (e) {
    return `(could not read crons: ${e.message})`;
  }
}

function statusGroup(objectives, statuses) {
  return objectives.filter((o) => statuses.includes(o.status));
}

function objRow(o) {
  const checks = (o.doneChecks || []).map((c) => `<code>${esc(c)}</code>`).join('<br>') || '—';
  const reason = o.blockedReason ? `<div class="reason">${esc(o.blockedReason)}</div>` : '';
  return `<tr>
    <td><span class="badge ${esc(o.status)}">${esc(o.status)}</span></td>
    <td><b>${esc(o.id)}</b><br>${esc(o.title)}${reason}</td>
    <td>${esc(o.attempts)} / stall ${esc(o.stallCount)}</td>
    <td>${checks}</td>
  </tr>`;
}

function html(state, progressTail, crons) {
  const o = state.objectives;
  const inflight = o.filter((x) => x.status === 'in_progress');
  const pending = statusGroup(o, ['draft', 'approved']);
  const done = statusGroup(o, ['done']);
  const blocked = statusGroup(o, ['blocked']);
  const g = state.global;
  const budget =
    g.budgetCapUsd > 0
      ? `$${g.budgetSpentUsd.toFixed(2)} / $${g.budgetCapUsd.toFixed(2)}`
      : `$${g.budgetSpentUsd.toFixed(2)} (no cap set)`;

  const section = (title, rows) =>
    `<h2>${title} <span class="count">${rows.length}</span></h2>` +
    (rows.length
      ? `<table><thead><tr><th>status</th><th>objective</th><th>attempts</th><th>definition of done</th></tr></thead><tbody>${rows
          .map(objRow)
          .join('')}</tbody></table>`
      : `<p class="muted">none</p>`);

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="30">
<title>OpenClaw Quickstart — Dashboard</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: ui-sans-serif, system-ui, sans-serif; margin: 0 auto; max-width: 980px; padding: 24px; }
  header { display:flex; justify-content:space-between; align-items:baseline; gap:12px; flex-wrap:wrap; }
  h1 { font-size: 20px; margin: 0; } h2 { font-size: 15px; margin: 22px 0 8px; }
  .count { font-weight: 400; color: #888; } .muted { color:#888; }
  table { width:100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align:left; padding:7px 9px; border-bottom:1px solid #8884; vertical-align: top; }
  code { font-size: 12px; }
  .badge { font-size:11px; padding:1px 7px; border-radius:10px; text-transform:uppercase; }
  .badge.draft{background:#9994}.badge.approved{background:#39f4}.badge.in_progress{background:#fb04}
  .badge.done{background:#2c52}.badge.blocked{background:#f444}
  .reason { color:#c33; font-size:12px; margin-top:3px; }
  pre { background:#8881; padding:12px; border-radius:8px; overflow:auto; font-size:12px; max-height:320px; }
  .pill { font-size:12px; background:#8882; padding:2px 9px; border-radius:10px; }
  a.chat { font-size:13px; }
</style></head><body>
<header>
  <h1>🦞 OpenClaw Quickstart</h1>
  <div>
    <span class="pill">budget ${esc(budget)}</span>
    <span class="pill">${g.loopCronId ? 'loop: active' : 'loop: idle/disabled'}</span>
    <span class="pill">updated ${esc(g.lastTickIso || nowIso())}</span>
  </div>
</header>
<p><a class="chat" href="/__openclaw__/">→ open WebChat to talk to the agent / drop new objectives</a></p>

${section('In-flight', inflight)}
${section('Pending (draft &amp; approved)', pending)}
${section('Blocked / error', blocked)}
${section('Done', done)}

<h2>Active crons</h2>
<pre>${esc(crons)}</pre>

<h2>Recent progress log</h2>
<pre>${esc(progressTail)}</pre>

<p class="muted">Auto-refreshes every 30s. To pause everything: <code>loop-admin pause</code> (or create <code>~/.openclaw/quickstart/PAUSE.flag</code>).</p>
</body></html>`;
}

async function main() {
  const state = readState();
  const crons = await cronList();
  const progressTail = tail(PATHS.progress, 40);
  fs.mkdirSync(CANVAS_DIR, { recursive: true });
  const tmp = path.join(CANVAS_DIR, `.dashboard.${process.pid}.tmp`);
  fs.writeFileSync(tmp, html(state, progressTail, crons), 'utf8');
  fs.renameSync(tmp, OUT);
  console.log(`[render ${nowIso()}] wrote ${OUT}`);
}

main();
