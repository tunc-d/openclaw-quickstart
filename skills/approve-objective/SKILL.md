---
name: approve-objective
description: Approve a drafted objective so the autonomous loop will execute it, and (re)create the gate cron if it is not running. Use when the user says "approve objective <id>", "approve OBJ-0001", "go ahead with that objective".
user-invocable: true
---

# approve-objective

Move a `draft` objective to `approved` and make sure the loop is running.

State dir: `~/.openclaw/quickstart/` (`$Q`).

## Steps

1. **Identify the objective id** from the user (e.g. `OBJ-0007`). If none given,
   list the current `draft` objectives and ask which one.

2. **Validate before approving** (refuse otherwise, explain why):
   - the objective exists and is currently `status: "draft"`;
   - its `doneChecks` is a non-empty array of shell commands. No checkable
     Definition of Done → send it back to **new-objective**, do not approve.

3. **Approve:** in `$Q/state.json` set the objective `status: "approved"`,
   `updatedIso` = now. Update its status line in `$Q/objectives.md` to `approved`.
   Append `APPROVED <id>` to `$Q/progress.md`.

4. **Ensure the loop is running.** Read `state.json` `global.loopCronId`. If it is
   `null` (loop self-disabled when the queue was empty), recreate the gate cron:
   ```
   openclaw cron create "every 10m" \
     --command "node ~/.openclaw/quickstart/scripts/gate.mjs" \
     --name quickstart-gate
   ```
   Then read back the new job id (`openclaw cron list`) and write it to
   `global.loopCronId` in `state.json`. If `loopCronId` is already set and the
   cron still exists, do nothing.

5. **Refresh + report.** Run
   `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`. Tell the human the
   objective is queued and roughly when the next gate tick runs.

## Note
Approval is the human checkpoint. Once approved, the loop runs this objective
unattended until it is `done` or `blocked`. The human does not need to approve
individual steps — only the plan.
