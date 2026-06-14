# Step 01 — Preflight (verify health + confirm CLI shapes)

Verify the environment before changing anything. If any check fails, **stop and
report** — do not continue.

## Checks

1. **OpenClaw present + version:**
   `openclaw --version` — record it. `openclaw doctor` — must be healthy. If
   `doctor` reports fixable issues, ask before running `openclaw doctor --fix`.

2. **Gateway is up:**
   `openclaw gateway status` (or equivalent). Confirm it is listening on
   `127.0.0.1:18789`. The dashboard + hooks depend on it.

3. **Node available:** `node --version` — must be ≥ 22. The scripts are Node-stdlib
   only, but they need a modern Node (uses `fetch`, ESM).

4. **Confirm the CLI flag shapes you will rely on** (versions differ — adapt):
   - `openclaw cron create --help` — confirm it accepts a schedule + `--command`,
     `--name`, `--model`, `--timeout-seconds`, `--session`. Note the exact spellings.
   - `openclaw cron list --help` and `openclaw cron remove --help`.
   - `openclaw skills install --help` and `openclaw skills list --help`.
   - If you plan to use hooks for dispatch (recommended), check the config for
     `hooks.enabled` / `hooks.token` (see step 04). If hooks aren't available in
     this version, you'll use the `--session isolated` worker-job fallback instead.

5. **Decide the dispatch method** (record which one):
   - **Preferred:** hooks. Confirm `hooks.enabled: true` and a `hooks.token` exist
     in `~/.openclaw/openclaw.json` (you may need to add them in step 04).
   - **Fallback:** a pre-created isolated worker cron job that the gate triggers via
     `openclaw cron run <id>` (set `OPENCLAW_WORKER_JOB`).

## Output
A short preflight report: version, doctor status, gateway status, node version,
confirmed flag spellings, chosen dispatch method. Then proceed to `02-scaffold.md`.

## Stop conditions
- `doctor` unhealthy and not auto-fixable → stop, report.
- Gateway not listening → stop, report (the dashboard/hooks won't work).
- Node < 22 → stop, report (scripts won't run).
