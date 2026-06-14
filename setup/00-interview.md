# Step 00 — Interview (collect everything up front)

Goal: ask the human **all** questions and permissions now, so the rest of setup
runs unattended. Ask them as a single batch, with sensible defaults in brackets.
Record the answers; you'll use them in later steps.

## Ask these

1. **Models** — run `openclaw models list` and show the human what's configured.
   Ask which model id maps to each role in `MODELS.md`:
   - default / orchestration  [their primary model]
   - hard reasoning           [strongest available]
   - cheap / bulk             [cheapest available]
   - long context             [largest-context available]
   If only one model is configured, use it for all four and note that.

2. **Budget cap (USD)** — a soft ceiling the loop will not exceed before blocking
   and waiting for you. [default: 5.00]. 0 = no cap (not recommended).

3. **Loop cadence** — how often the gate cron checks for work. [default: every 10m].
   Idle ticks are nearly free (pure script), so 10m is fine for most.

4. **Stall limit** — consecutive no-progress ticks before an objective auto-blocks
   and waits for you. [default: 3].

5. **Worker timeout** — hard wall-clock per worker turn. [default: 600 seconds].

6. **Permission to create crons** — confirm you may register cron jobs
   (`quickstart-gate`, a dashboard refresh, weekly `openclaw doctor`). [default: yes].

7. **Permission to run shell commands** during objectives — the worker runs
   Definition-of-Done checks (e.g. `test -f`, `npm test`). Confirm scope/limits.

8. **Confirm local-only** — no outbound notifications will be configured. You will
   check the dashboard / WebChat yourself. [confirm].

## Record
Write the answers into a scratch note you keep for this session. You'll bake them
into `state.json` (budget, stall) and `MODELS.md` (model ids) and the cron commands
(cadence, timeout). Then proceed to `01-preflight.md`.

## If the human is already AFK
If they said "just use defaults", use every default above, use the single
configured model for all four roles, and proceed — but in the final summary, flag
clearly which defaults were assumed so they can adjust later via `loop-admin`.
