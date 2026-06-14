# Step 05 — Dashboard

The dashboard is a single static HTML page regenerated from state by
`render-dashboard.mjs`. There is no separate server to run — the Gateway serves the
canvas dir.

## Actions

1. **Render it now:** `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`.
   It writes to `~/.openclaw/canvas/quickstart/dashboard.html`.

2. **Confirm the canvas path.** This version of OpenClaw serves the canvas host
   under `/__openclaw__/canvas/`. Verify the file is reachable at:
   `http://127.0.0.1:18789/__openclaw__/canvas/quickstart/dashboard.html`
   If the canvas dir differs in this version, find the served canvas root (check
   the gateway/architecture docs or `openclaw` config) and set
   `OPENCLAW_CANVAS_DIR` in the dashboard cron's `--command-env` accordingly, then
   re-render. The page must load and show the objectives table.

3. **Note the two URLs for the human:**
   - Dashboard: `http://127.0.0.1:18789/__openclaw__/canvas/quickstart/dashboard.html`
   - WebChat (talk to the agent / drop objectives):
     `http://127.0.0.1:18789/__openclaw__/`

## What the dashboard shows
In-flight, pending (draft/approved), blocked (+reason), done, active crons, budget
spent vs cap, and the recent progress log. It auto-refreshes every 30s and is
regenerated every 5m by the dashboard cron and at the end of every worker tick.

## Verify
The page loads in a browser and reflects the current `state.json` (it will show
OBJ-0001 as draft). Then proceed to `06-verify.md`.
