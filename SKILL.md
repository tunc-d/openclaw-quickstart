---
name: quickstart-setup
description: One-shot, idempotent setup that turns a fresh OpenClaw install into a reliable self-driving agent — objectives loop, status dashboard, self-improvement, and safe cron management. Use when the user says "run the quickstart setup", "set up quickstart", "bootstrap this agent".
user-invocable: true
---

# quickstart-setup

You are setting up the **OpenClaw Quickstart** on a fresh instance. The human will
likely go AFK after the interview, so **collect everything up front**, then run the
rest unattended, **verifying after every step**.

## Operating rules (read before starting)
1. **Idempotent:** every step must be safe to re-run. Check before you create.
   Never overwrite existing `state.json` / `objectives.md` / `progress.md` /
   `LESSONS.md` / `MODELS.md` if they already exist — those hold live state.
2. **Verify after each step.** If a command fails or output is unexpected,
   **stop and tell the human** — do not guess or push forward.
3. **Confirm CLI shape before relying on it.** OpenClaw flags vary by version.
   Before using a flag, run the relevant `openclaw <cmd> --help` and adapt. If a
   documented flag is missing, stop and ask.
4. **Do not invent.** If something is ambiguous (a model id, a token, a path),
   ask the human rather than assuming.

## Where this skill bundle lives
After `openclaw skills install git:tunc-d/openclaw-quickstart@main`, the bundle
files (this `SKILL.md`, `setup/`, `templates/`, `skills/`, `scripts/`) are on disk
in the installed skill directory. Find that directory (the folder containing this
SKILL.md). Call it `$BUNDLE`. You will copy `templates/`, `skills/`, and `scripts/`
out of `$BUNDLE` into `~/.openclaw/` during setup.

## Run the steps in order
Open and follow each file in `$BUNDLE/setup/`, in order. Do not skip:

1. `setup/00-interview.md` — collect ALL inputs/permissions up front.
2. `setup/01-preflight.md` — verify OpenClaw health + confirm CLI flag shapes.
3. `setup/02-scaffold.md` — create `~/.openclaw/quickstart/` state dir + files + git.
4. `setup/03-skills.md` — install the sub-skills.
5. `setup/04-crons.md` — register the gate cron + maintenance crons.
6. `setup/05-dashboard.md` — first dashboard render + how to open it.
7. `setup/06-verify.md` — end-to-end self-test, then report a summary.

When finished, give the human a short summary: what was created, the dashboard URL,
the WebChat URL, and the three things they can now say
(`new-objective`, `approve-objective`, `status`).
