# Step 03 — Install the sub-skills

Make the six operational skills available to the agent. Idempotent: re-installing
just refreshes them.

## The skills (from `$BUNDLE/skills/`)
- `objective-worker`  — the one-step LLM tick (model-invocable only)
- `new-objective`     — intake + draft plan + Definition of Done (user-invocable)
- `approve-objective` — approve a draft, (re)create the loop (user-invocable)
- `status`            — regenerate + summarize dashboard (user-invocable)
- `loop-admin`        — pause/resume/create/disable/delete crons, budget (user-invocable)
- `retrospective`     — append a lesson on failure/stall (model-invocable only)

## Actions

1. **Install each skill.** Prefer the local-dir install so it works offline and is
   deterministic. For each skill folder under `$BUNDLE/skills/<name>`:
   ```
   openclaw skills install $BUNDLE/skills/<name> --as <name>
   ```
   (Confirm the exact flag via `openclaw skills install --help` from step 01. If
   `--as` isn't supported in this version, install by copying the folder into
   `~/.openclaw/skills/<name>/` directly — a `SKILL.md` under a skills root is all
   that's required for discovery.)

2. **Verify discovery:** `openclaw skills list` must show all six. The two
   model-only skills (`objective-worker`, `retrospective`) should NOT appear as
   slash commands (they have `user-invocable: false`); that's correct.

3. **Confirm a new session sees them.** Skills are snapshotted at session start, so
   the slash commands `new-objective`, `approve-objective`, `status`, `loop-admin`
   become available in the NEXT session/turn. Note this for the human.

## Verify
`openclaw skills list` shows the six skills with no load errors. Then proceed to
`04-crons.md`.
