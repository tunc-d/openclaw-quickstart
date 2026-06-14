// lib-state.mjs — deterministic helpers shared by gate.mjs and render-dashboard.mjs.
// Node stdlib only (no npm install). Works on Windows + POSIX.
//
// Responsibilities:
//   - locate the quickstart state directory
//   - atomic read/write of state.json (temp file + rename)
//   - append-only writes to progress.md
//   - PID-aware lock acquire/release (prevents concurrent gate ticks)
//   - small schema sanity checks
//
// State dir layout (created by setup/02-scaffold.md):
//   ~/.openclaw/quickstart/
//     objectives.md  state.json  progress.md  LESSONS.md  MODELS.md
//     .lock          (transient)  PAUSE.flag (presence = paused)

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const HOME = os.homedir();
export const STATE_DIR =
  process.env.OPENCLAW_QUICKSTART_DIR || path.join(HOME, '.openclaw', 'quickstart');

export const PATHS = {
  dir: STATE_DIR,
  state: path.join(STATE_DIR, 'state.json'),
  objectives: path.join(STATE_DIR, 'objectives.md'),
  progress: path.join(STATE_DIR, 'progress.md'),
  lessons: path.join(STATE_DIR, 'LESSONS.md'),
  models: path.join(STATE_DIR, 'MODELS.md'),
  pause: path.join(STATE_DIR, 'PAUSE.flag'),
  lock: path.join(STATE_DIR, '.lock'),
  // dashboard.html is written into the Gateway canvas dir; see render-dashboard.mjs
};

export function nowIso() {
  // Callers pass no args; Date is allowed in scripts (this is plain Node, not a workflow script).
  return new Date().toISOString();
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// ---- state.json ------------------------------------------------------------

export function defaultState() {
  return {
    version: 1,
    global: {
      loopCronId: null,        // id of the "quickstart-gate" cron, if created
      paused: false,           // mirrors PAUSE.flag for convenience
      budgetCapUsd: 0,         // 0 = no cap configured yet (set in interview)
      budgetSpentUsd: 0,
      stallMax: 3,             // consecutive no-progress ticks before "blocked"
      lastTickIso: null,
    },
    objectives: [],            // see objectiveTemplate()
  };
}

export function objectiveTemplate(id, title) {
  return {
    id,
    title,
    description: '',
    status: 'draft',           // draft | approved | in_progress | blocked | done
    blockedReason: null,
    attempts: 0,
    stallCount: 0,
    approvedPlan: null,        // filled by approve-objective
    doneChecks: [],            // array of shell commands that must exit 0
    lastEvidence: null,        // { iso, checks:[{cmd,exit,ok}], note }
    budgetSpentUsd: 0,
    createdIso: nowIso(),
    updatedIso: nowIso(),
  };
}

export function readState() {
  try {
    const raw = fs.readFileSync(PATHS.state, 'utf8');
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || !Array.isArray(s.objectives)) {
      throw new Error('state.json missing required shape');
    }
    // forward-compat: fill any missing global keys from defaults
    s.global = { ...defaultState().global, ...(s.global || {}) };
    return s;
  } catch (err) {
    if (err.code === 'ENOENT') return defaultState();
    throw new Error(`state.json is unreadable/corrupt: ${err.message}`);
  }
}

// Atomic write: write to a temp file in the same dir, then rename over the target.
export function writeState(state) {
  ensureDir(STATE_DIR);
  state.global.lastTickIso = state.global.lastTickIso || null;
  const tmp = path.join(STATE_DIR, `.state.${process.pid}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, PATHS.state);
}

// ---- progress.md (append-only) --------------------------------------------

export function appendProgress(line) {
  ensureDir(STATE_DIR);
  const entry = `\n### [${nowIso()}] ${line}\n`;
  fs.appendFileSync(PATHS.progress, entry, 'utf8');
}

// ---- lock ------------------------------------------------------------------

function pidIsAlive(pid) {
  if (!pid || Number.isNaN(pid)) return false;
  try {
    process.kill(pid, 0); // signal 0 = liveness probe, doesn't actually kill
    return true;
  } catch (e) {
    return e.code === 'EPERM'; // exists but not ours
  }
}

// Returns true if lock acquired, false if another live gate holds it.
export function acquireLock() {
  ensureDir(STATE_DIR);
  try {
    // 'wx' = create exclusively; fails if file exists
    const fd = fs.openSync(PATHS.lock, 'wx');
    fs.writeSync(fd, String(process.pid));
    fs.closeSync(fd);
    return true;
  } catch (err) {
    if (err.code !== 'EEXIST') throw err;
    // lock exists — is the owner still alive?
    const owner = parseInt(fs.readFileSync(PATHS.lock, 'utf8').trim(), 10);
    if (pidIsAlive(owner)) return false; // genuine concurrent run
    // stale lock from a crashed run — reclaim it
    fs.writeFileSync(PATHS.lock, String(process.pid));
    return true;
  }
}

export function releaseLock() {
  try {
    fs.unlinkSync(PATHS.lock);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

export function isPaused() {
  return fs.existsSync(PATHS.pause);
}

// ---- queue selection -------------------------------------------------------

// The objective the loop should work on this tick: a single in_progress one,
// otherwise the first approved one (FIFO). null when the queue is drained.
export function pickActiveObjective(state) {
  return (
    state.objectives.find((o) => o.status === 'in_progress') ||
    state.objectives.find((o) => o.status === 'approved') ||
    null
  );
}

export function hasPendingWork(state) {
  return state.objectives.some(
    (o) => o.status === 'in_progress' || o.status === 'approved'
  );
}
