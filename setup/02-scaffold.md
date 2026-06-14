# Step 02 — Scaffold the state directory

Create `~/.openclaw/quickstart/` and seed it from `$BUNDLE/templates/`. **Idempotent:
never overwrite a state file that already exists** — those may hold live progress.

## Actions

1. **Create dirs:**
   - `~/.openclaw/quickstart/`
   - `~/.openclaw/quickstart/scripts/`

2. **Copy the scripts** (always refresh these — they are code, not state):
   Copy `$BUNDLE/scripts/{lib-state.mjs,gate.mjs,render-dashboard.mjs}` into
   `~/.openclaw/quickstart/scripts/` (overwrite OK).

3. **Seed the state files — only if absent.** For each of:
   `objectives.md`, `state.json`, `progress.md`, `LESSONS.md`, `MODELS.md` —
   if `~/.openclaw/quickstart/<file>` does NOT exist, copy it from
   `$BUNDLE/templates/<file>`. If it already exists, leave it untouched and note
   "kept existing".

4. **Fill in interview answers** (edit, don't recreate):
   - `MODELS.md`: replace the four `REPLACE_*` placeholders with the real model ids
     from step 00. If a placeholder is still unknown, stop and ask.
   - `state.json` `global`: set `budgetCapUsd`, `stallMax` from step 00.

5. **Initialise git in the state dir** (for audit + rollback), if not already a repo:
   - `git -C ~/.openclaw/quickstart init`
   - create a `.gitignore` containing `.lock` and `.state.*.tmp`
   - `git -C ~/.openclaw/quickstart add -A && git -C ~/.openclaw/quickstart commit -m "quickstart: scaffold"`
   - If git is unavailable, skip and note it (non-fatal).

6. **Smoke-test the scripts** (no LLM, safe):
   - `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs` — must write
     `dashboard.html` without error.
   - `node -e "import('file://'+process.cwd()+'/...')"` is not needed; instead run
     `OPENCLAW_QUICKSTART_DIR=~/.openclaw/quickstart node ~/.openclaw/quickstart/scripts/gate.mjs`
     once with no approved work — it should log "queue drained" or pending state and
     exit 0 without dispatching. (At this point OBJ-0001 is still `draft`, so the
     gate will self-disable / idle — that's expected.)

## Verify
`state.json` parses as valid JSON; `MODELS.md` has no `REPLACE_` left; the scripts
ran without throwing. Then proceed to `03-skills.md`.
