# Step 06 — Verify end-to-end, then summarize

Prove the whole machine works using the seeded self-test objective, then report.

## A. Happy-path loop (the self-test)
1. Approve the self-test: run the `approve-objective` flow for `OBJ-0001`
   (or set its status to `approved` in `state.json` + `objectives.md`). Ensure the
   gate cron exists (`loopCronId` set).
2. Trigger one gate tick immediately instead of waiting:
   `openclaw cron run <quickstart-gate id>`.
3. Observe: the gate promotes OBJ-0001 to `in_progress` and dispatches one worker
   tick. The worker creates `~/.openclaw/quickstart/SELFTEST_OK`, runs the two
   `doneChecks`, and marks the objective `done`.
4. Trigger one more gate tick. The queue is now empty → the gate **self-removes**
   `quickstart-gate` and sets `loopCronId: null`.
5. Confirm via:
   - `openclaw cron list` (no `quickstart-gate`)
   - `progress.md` shows `START → DONE OBJ-0001` with evidence
   - dashboard shows OBJ-0001 under Done

## B. Guard checks (anti-garbage valves)
- **Pause:** `loop-admin pause` → create `PAUSE.flag` → run a gate tick → it logs
  "PAUSE.flag present" and exits with no dispatch. Then `loop-admin resume`.
- **Stall:** (optional) add a temp objective whose `doneChecks` can never pass and
  whose plan can't change state; run gate ticks until `stallCount` hits `stallMax`
  → it flips to `blocked` with a reason and stops dispatching. Remove the temp
  objective afterwards.
- **Budget:** set `budgetCapUsd` to a tiny value with `budgetSpentUsd` above it →
  gate blocks dispatch. Restore the real cap afterwards.
- **Concurrency:** run two gate ticks back-to-back; the second exits on the lock.

## C. Idempotency
Re-run `quickstart-setup` from the top. It must make no destructive changes: state
files kept, scripts refreshed, skills/crons not duplicated. Report "second run was
a no-op".

## D. Final summary to the human
Report:
- versions + dispatch method used (hooks or worker-job),
- what was created (state dir, 6 skills, crons),
- the dashboard URL + WebChat URL,
- the commands they now have: `new-objective`, `approve-objective`, `status`,
  `loop-admin` (pause/resume/set-budget/...),
- any defaults you assumed (from step 00),
- confirmation that OBJ-0001 completed and the loop self-disabled (so it's clean
  and idle, costing nothing until the next approved objective).
