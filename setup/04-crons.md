# Step 04 — Register crons + wire dispatch

Set up the deterministic gate cron (the loop), a dashboard refresh, and a weekly
health cron. Confirm flag spellings from step 01 first.

## A. Wire the worker dispatch (choose the method from step 01)

### Preferred: hooks
1. Ensure `~/.openclaw/openclaw.json` has:
   ```json5
   hooks: { enabled: true, token: "<generate-a-long-random-token>", path: "/hooks" }
   ```
   If `hooks` is absent, add it. Generate a strong token (e.g. `openclaw` may have a
   helper; otherwise a 32+ char random string). **Confirm with the human before
   editing `openclaw.json`** and back it up first (`cp openclaw.json openclaw.json.bak`).
2. Restart/reload the gateway if required for the hook to take effect
   (`openclaw doctor` / gateway restart per this version's docs).
3. The gate reads the token from env `OPENCLAW_HOOK_TOKEN`. Make it available to
   cron command jobs — set it via the cron `--command-env` flag (see B), e.g.
   `--command-env OPENCLAW_HOOK_TOKEN=<token>`.

### Fallback: isolated worker job
1. Create a reusable isolated worker cron that does nothing on a schedule but can be
   triggered on demand:
   ```
   openclaw cron create "every 365d" \
     --session isolated \
     --name quickstart-worker \
     --message "Run the objective-worker skill for the current in_progress objective. Do exactly one bounded step per its SKILL.md." \
     --model <default model id> \
     --timeout-seconds <worker timeout from step 00>
   ```
   Record its job id; the gate will trigger it via `openclaw cron run <id>` when you
   set `OPENCLAW_WORKER_JOB=<id>` in the gate cron's `--command-env`.

## B. Create the gate cron (the loop)
```
openclaw cron create "<cadence from step 00, e.g. every 10m>" \
  --command "node ~/.openclaw/quickstart/scripts/gate.mjs" \
  --command-env OPENCLAW_HOOK_TOKEN=<token>   # and/or OPENCLAW_WORKER_JOB=<id> \
  --name quickstart-gate
```
- Read the new job id from `openclaw cron list` and write it into
  `state.json` → `global.loopCronId`.

## C. Dashboard refresh cron (cheap, no LLM)
```
openclaw cron create "every 5m" \
  --command "node ~/.openclaw/quickstart/scripts/render-dashboard.mjs" \
  --name quickstart-dashboard
```

## D. Weekly self-heal cron (cheap, no LLM)
```
openclaw cron create "0 4 * * MON" \
  --command "openclaw doctor --fix" \
  --name quickstart-doctor
```

## E. Set session retention so isolated sessions auto-prune
In `~/.openclaw/openclaw.json`, set `cron.sessionRetention: "24h"` (cleanup of
stale instances, as requested). Confirm + back up before editing.

## Verify
`openclaw cron list` shows `quickstart-gate`, `quickstart-dashboard`,
`quickstart-doctor` (and `quickstart-worker` if using the fallback).
`state.json.global.loopCronId` matches the gate's id. Then proceed to `05-dashboard.md`.

## Note on "self-disable when done"
The gate removes `quickstart-gate` automatically when the objective queue is empty,
and `approve-objective` / `loop-admin create-loop` recreate it when new work is
approved. The dashboard + doctor crons stay (they're cheap and useful).
