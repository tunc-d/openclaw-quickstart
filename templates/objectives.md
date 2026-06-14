# Objectives

This is the **canonical, human-readable queue**. The loop only ever works on an
objective that is `approved` (or already `in_progress`). `state.json` is the
machine mirror of this file — keep them in sync (the skills do this for you).

**The single most important field is "Definition of Done": one or more shell
commands that must each exit 0.** "Done" is proven by these checks, never by the
agent asserting it. If you can't express done as a check, the objective is too
vague — split it until you can.

Status values: `draft` → `approved` → `in_progress` → `done` (or `blocked`).

How to add work:
- Via chat: ask the agent to run **new-objective** (it drafts the plan + checks).
- Then run **approve-objective** to move it to `approved` so the loop picks it up.
- Or hand-author an entry below and set its status to `approved` directly.

---

## OBJ-0001 — Self-test: prove the loop end-to-end
- **status:** draft
- **description:** A throwaway objective that the loop can complete in one step,
  so you can watch draft → approve → in_progress → done → loop self-disables.
- **plan:** Create the file `~/.openclaw/quickstart/SELFTEST_OK` containing the text `ok`.
- **Definition of Done:**
  - `test -f ~/.openclaw/quickstart/SELFTEST_OK`
  - `grep -q ok ~/.openclaw/quickstart/SELFTEST_OK`

<!-- Add new objectives below this line. Keep the same field shape. -->
