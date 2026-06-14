---
name: objective-worker
description: Execute exactly ONE bounded step toward the active quickstart objective, prove progress with Definition-of-Done checks, and update state. Invoked by the gate cron, not by humans.
user-invocable: false
---

# objective-worker

You are dispatched by `gate.mjs` to make **one bounded step** of progress on the
active objective. The gate has already verified: not paused, not over budget, not
stalled, no other run in flight. Your job is one careful step — never a sprint.

State dir: `~/.openclaw/quickstart/` (call it `$Q`). Files: `state.json`,
`objectives.md`, `progress.md`, `LESSONS.md`, `MODELS.md`.

## Contract — do these in order, then STOP

1. **Read context first.** Read `$Q/LESSONS.md` (apply anything relevant) and
   `$Q/MODELS.md` (pick models per its table). Read `$Q/state.json` and find the
   one objective with `status: "in_progress"`. That is your objective. Read its
   `approvedPlan` and `doneChecks`.

2. **Check if already done.** Run every command in `doneChecks`. If ALL exit 0,
   skip to step 5 (complete) — do not do more work.

3. **Do ONE bounded unit of work** toward `approvedPlan`. "One unit" = the
   smallest reviewable increment (one file, one function, one command). Do NOT
   attempt the whole objective. Prefer real actions (write a file, run a command)
   over describing them. Use `--model` per `MODELS.md` for any sub-task you spawn.
   Never edit `~/.openclaw/openclaw.json`.

4. **Re-run the `doneChecks`** and capture each command's exit code + a short
   snippet of output. This is your **evidence**. Never claim done without it.

5. **Record the outcome** by editing `$Q/state.json` for this objective (keep it
   valid JSON; write the whole file back):
   - **All checks pass →** set `status: "done"`, set `lastEvidence` to
     `{ "iso": "<now>", "checks": [{cmd, exit, ok}], "note": "<1 line>" }`,
     reset `stallCount: 0`. Move the objective's entry in `objectives.md` to a
     `## Done` section and set its status line to `done`. Append to `progress.md`:
     `DONE <id>: <evidence summary>`.
   - **Checks fail but you made real, verifiable progress →** leave
     `status: "in_progress"`, set `lastEvidence`, set `stallCount: 0`, append
     `STEP <id>: <what changed + remaining>` to `progress.md`.
   - **No verifiable progress (you couldn't change observable state) →**
     leave `status: "in_progress"`, increment `stallCount` by 1, append
     `STEP <id>: no measurable progress (stall <n>)`. Then **invoke the
     `retrospective` skill** to record why, so the next tick does better. (The
     gate will auto-block this objective once `stallCount` reaches `stallMax`.)

6. **Refresh the dashboard:** run
   `node $Q/scripts/render-dashboard.mjs` — wait, the scripts live at
   `~/.openclaw/quickstart/scripts/`. Run
   `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`.

7. **STOP.** Exactly one step per dispatch. Do not loop, do not start the next
   objective, do not "keep going to be helpful". The cron will call you again.

## Anti-garbage rules (non-negotiable)
- Never mark `done` without passing `doneChecks` as evidence.
- If the objective is ambiguous or the plan is wrong, do NOT improvise a new
  goal. Set `status: "blocked"`, `blockedReason: "<what's unclear>"`, append a
  `BLOCKED` line, and stop. A human will clarify.
- Honesty: if a check fails, say so in the log. Never edit a check to make it pass.
- Keep each step small enough that a human could review it in under a minute.
