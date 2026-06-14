---
name: loop-admin
description: Manage the autonomous loop and its crons — pause/resume the whole system, create/disable/delete the gate cron, and adjust budget or stall limits. Use when the user says "pause the agent", "resume", "stop the loop", "create the loop", "set budget", "kill switch".
user-invocable: true
---

# loop-admin

Safe, explicit control over the loop. Every destructive action is confirmed and
logged. State dir: `~/.openclaw/quickstart/` (`$Q`).

## Commands you handle

### pause  (hard kill switch)
- Create the file `$Q/PAUSE.flag` (any content). The gate checks this first and
  exits immediately every tick — no LLM spend, no work — until resumed.
- Set `global.paused: true` in `state.json`. Append `PAUSE` to `progress.md`.
- Confirm to the human that the loop is paused and nothing will run.

### resume
- Delete `$Q/PAUSE.flag`. Set `global.paused: false`. Append `RESUME`.
- If `global.loopCronId` is null but there is pending work, recreate the gate cron
  (see **create-loop**).

### create-loop
- If `global.loopCronId` is already set and the cron exists, do nothing.
- Else:
  ```
  openclaw cron create "every 10m" \
    --command "node ~/.openclaw/quickstart/scripts/gate.mjs" \
    --name quickstart-gate
  ```
  Read the new id from `openclaw cron list`, write it to `global.loopCronId`.

### disable-loop  (stop scheduling, keep state)
- `openclaw cron remove <global.loopCronId>`; set `loopCronId: null`. Append
  `LOOP-DISABLED`. (Pending objectives stay queued; resume/create-loop restarts.)

### delete-cron <id>  / list-crons
- `list-crons`: run `openclaw cron list` and show it.
- `delete-cron <id>`: confirm with the human first, then `openclaw cron remove <id>`.
  Never delete a cron you didn't identify with the human.

### set-budget <usd>
- Set `global.budgetCapUsd` to the number. Append `BUDGET-CAP <usd>`. The gate
  blocks dispatch once `budgetSpentUsd` reaches the cap.

### set-stall <n>
- Set `global.stallMax` to the integer (consecutive no-progress ticks before an
  objective is auto-blocked). Default 3.

## Rules
- Always write changes to `state.json` atomically (write the whole valid file).
- Always append a one-line event to `progress.md`.
- Always re-render: `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`.
- Confirm before anything destructive (delete-cron, disable-loop).
