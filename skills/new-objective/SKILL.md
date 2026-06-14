---
name: new-objective
description: Capture a new objective from the human, draft a concrete plan and machine-checkable Definition-of-Done, and add it as a draft awaiting approval. Use when the user says "new objective", "add an objective", "I want you to ...".
user-invocable: true
---

# new-objective

Turn a human's request into a **well-formed, approval-ready objective**. You do
NOT start work here — you only draft. Execution happens later, after approval,
via the loop.

State dir: `~/.openclaw/quickstart/` (`$Q`).

## Steps

1. **Understand the ask.** If the request is vague, ask 1–3 sharp questions until
   you can state the goal in one sentence and define done as concrete checks.
   Don't proceed on a fuzzy goal.

2. **Draft a plan**: 2–6 concrete steps. Realistic for a smaller model — small,
   verifiable increments.

3. **Draft the Definition of Done** — the most important part. Express success as
   **shell commands that exit 0** (file exists, test passes, output contains X,
   command returns 0). If you cannot, the objective is too vague — narrow it or
   split it. Examples:
   - `test -f report.md`
   - `npm test --silent`
   - `grep -q "SUCCESS" build.log`

4. **Allocate an id**: `OBJ-NNNN` (next free number; check `state.json`).

5. **Write it as a `draft`:**
   - Append an entry to `$Q/objectives.md` using the standard field shape
     (status, description, plan, Definition of Done).
   - Add the matching object to `$Q/state.json` `objectives[]` with
     `status: "draft"`, the `doneChecks` array, and `approvedPlan` set to the plan.
   - Append `DRAFT <id>: <title>` to `$Q/progress.md`.
   - Run `node ~/.openclaw/quickstart/scripts/render-dashboard.mjs`.

6. **Show the human** the drafted plan + Definition-of-Done and tell them:
   *"Reply with `approve-objective <id>` to queue it for the loop, or tell me what
   to change."* Do not start executing.

## Rule
A draft with no machine-checkable Definition of Done is not allowed to become
`approved`. Keep iterating with the human until done is checkable.
