---
name: status
description: Regenerate the dashboard and give a concise status summary of objectives (pending/in-flight/done/blocked), active crons, and budget. Use when the user says "status", "what's the agent doing", "show the dashboard", "where are we".
user-invocable: true
---

# status

Give the human a fast, accurate picture without guessing.

State dir: `~/.openclaw/quickstart/` (`$Q`).

## Steps

1. **Regenerate the dashboard** (so the HTML is current):
   `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`.

2. **Read the source of truth** — `$Q/state.json` — and summarize from it (do not
   invent status; report exactly what the file says):
   - In-flight: objectives with `status: "in_progress"` (+ attempts, stallCount).
   - Pending: `draft` (awaiting your approval) and `approved` (queued).
   - Blocked: `status: "blocked"` + their `blockedReason`.
   - Done: count + the most recent few.
   - Budget: `global.budgetSpentUsd` vs `global.budgetCapUsd`.
   - Loop: whether `global.loopCronId` is set (active) or null (idle/disabled).

3. **Show active crons:** run `openclaw cron list` and include the relevant rows.

4. **Tail the log:** show the last ~10 lines of `$Q/progress.md` so the human sees
   recent events.

5. **Point to the dashboard URL:**
   `http://127.0.0.1:18789/__openclaw__/canvas/quickstart/dashboard.html`
   and remind them they can talk to you / drop objectives in WebChat at
   `http://127.0.0.1:18789/__openclaw__/`.

Be concise. If anything is `blocked`, lead with that — it's what needs a human.
