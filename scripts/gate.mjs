#!/usr/bin/env node
// gate.mjs — the deterministic heart of the autonomous loop.
//
// Run by a COMMAND-style cron (no LLM cost when idle), e.g.:
//   openclaw cron create "every 10m" --command "node ~/.openclaw/quickstart/scripts/gate.mjs" --name quickstart-gate
//
// Each tick this script decides — using plain code, never the model — WHETHER to
// spend any LLM at all, then dispatches at most ONE bounded worker turn.
//
// Order of checks (cheapest / safest first):
//   1. PAUSE.flag present            -> exit (hard kill switch)
//   2. another live gate holds lock  -> exit (no concurrent runs)
//   3. no pending work               -> self-disable the gate cron, exit
//   4. over budget                   -> mark objective blocked, exit
//   5. stalled (no progress x N)     -> mark objective blocked, exit
//   6. otherwise                     -> dispatch one worker turn, exit
//
// Dispatch uses the Gateway hooks endpoint (POST /hooks/agent). The webhook token
// and port are read from env so setup can wire them deterministically:
//   OPENCLAW_HOOK_URL    (default http://127.0.0.1:18789/hooks/agent)
//   OPENCLAW_HOOK_TOKEN  (required for dispatch; if absent, gate logs and exits)
//   OPENCLAW_WORKER_JOB  (optional fallback cron job id: `openclaw cron run <id>`)
//
// Exit code is always 0 on a handled tick — a non-zero exit would make the cron
// engine treat the tick as an error and retry, which we don't want for idle ticks.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  PATHS,
  readState,
  writeState,
  appendProgress,
  acquireLock,
  releaseLock,
  isPaused,
  pickActiveObjective,
  hasPendingWork,
  nowIso,
} from './lib-state.mjs';

const pexec = promisify(execFile);
const SCRIPT_DIR = import.meta.dirname || path.dirname(fileURLToPath(import.meta.url));
const RENDER_SCRIPT = path.join(SCRIPT_DIR, 'render-dashboard.mjs');
const HOOK_URL = process.env.OPENCLAW_HOOK_URL || 'http://127.0.0.1:18789/hooks/agent';
const HOOK_TOKEN = process.env.OPENCLAW_HOOK_TOKEN || '';
const WORKER_JOB = process.env.OPENCLAW_WORKER_JOB || '';

function log(msg) {
  // command crons capture stdout into the run log; keep it terse + greppable
  console.log(`[gate ${nowIso()}] ${msg}`);
}

async function selfDisable(state) {
  const id = state.global.loopCronId;
  if (id) {
    try {
      await pexec('openclaw', ['cron', 'remove', String(id)]);
      log(`queue drained -> removed gate cron ${id}`);
    } catch (e) {
      log(`queue drained but failed to remove cron ${id}: ${e.message}`);
    }
  }
  state.global.loopCronId = null;
  writeState(state);
  await renderDashboard();
}

async function renderDashboard() {
  try {
    await pexec('node', [RENDER_SCRIPT]);
  } catch (e) {
    log(`dashboard render failed (non-fatal): ${e.message}`);
  }
}

async function dispatchWorker(objective) {
  const prompt =
    `You are the quickstart objective-worker. Execute exactly ONE bounded step toward ` +
    `objective "${objective.id}" (${objective.title}). Read the objective-worker SKILL.md ` +
    `for the full contract: read LESSONS.md and MODELS.md first, do one small reviewable ` +
    `step, run the Definition-of-Done checks, capture evidence, then update state via the ` +
    `documented helpers. Do not exceed one step.`;

  if (HOOK_TOKEN) {
    const res = await fetch(HOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${HOOK_TOKEN}`,
      },
      body: JSON.stringify({ message: prompt, objectiveId: objective.id }),
    });
    if (!res.ok) throw new Error(`hook ${res.status}: ${await res.text()}`);
    return 'hook';
  }
  if (WORKER_JOB) {
    await pexec('openclaw', ['cron', 'run', WORKER_JOB]);
    return 'cron-run';
  }
  throw new Error('no dispatch method: set OPENCLAW_HOOK_TOKEN or OPENCLAW_WORKER_JOB');
}

async function main() {
  // 1. hard pause
  if (isPaused()) {
    log('PAUSE.flag present -> exiting');
    return;
  }

  // 2. concurrency lock
  if (!acquireLock()) {
    log('another gate run holds the lock -> exiting');
    return;
  }

  try {
    const state = readState();
    state.global.lastTickIso = nowIso();

    // 3. nothing to do -> self-disable so we stop costing cron cycles
    if (!hasPendingWork(state)) {
      await selfDisable(state);
      return;
    }

    const obj = pickActiveObjective(state);

    // 4. budget guard
    const cap = state.global.budgetCapUsd;
    if (cap > 0 && state.global.budgetSpentUsd >= cap) {
      obj.status = 'blocked';
      obj.blockedReason = `budget cap reached ($${state.global.budgetSpentUsd} >= $${cap})`;
      obj.updatedIso = nowIso();
      writeState(state);
      appendProgress(`BLOCKED ${obj.id}: ${obj.blockedReason}`);
      await renderDashboard();
      log(`objective ${obj.id} blocked on budget`);
      return;
    }

    // 5. stall guard
    if (obj.stallCount >= state.global.stallMax) {
      obj.status = 'blocked';
      obj.blockedReason = `no measurable progress in ${obj.stallCount} consecutive ticks`;
      obj.updatedIso = nowIso();
      writeState(state);
      appendProgress(`BLOCKED ${obj.id}: ${obj.blockedReason}`);
      await renderDashboard();
      log(`objective ${obj.id} blocked on stall`);
      return;
    }

    // 6. promote approved -> in_progress and dispatch one worker turn
    if (obj.status === 'approved') {
      obj.status = 'in_progress';
      obj.updatedIso = nowIso();
      appendProgress(`START ${obj.id}: ${obj.title}`);
    }
    obj.attempts += 1;
    obj.updatedIso = nowIso();
    writeState(state);

    const method = await dispatchWorker(obj);
    log(`dispatched worker for ${obj.id} via ${method} (attempt ${obj.attempts})`);
  } catch (err) {
    log(`tick error (handled): ${err.message}`);
    appendProgress(`GATE-ERROR: ${err.message}`);
  } finally {
    releaseLock();
  }
}

main();
