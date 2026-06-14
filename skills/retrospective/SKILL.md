---
name: retrospective
description: After a failure or a stall, record one concrete, actionable lesson into LESSONS.md so the next attempt does better. Invoked by the objective-worker, not by humans.
user-invocable: false
---

# retrospective

This is the "learn from mistakes" step. The worker calls it after a stall or a
clear failure. Keep it tiny and honest — one good lesson beats five vague ones.

State dir: `~/.openclaw/quickstart/` (`$Q`). Target file: `$Q/LESSONS.md`.

## Steps

1. **Diagnose in one sentence:** what actually went wrong this tick? (e.g. "tried
   to run tests before installing deps", "assumed a file path that didn't exist".)
   Base this on observed evidence from `progress.md` / command output — not guesses.

2. **Decide if it's worth recording.** Only record a lesson that is **actionable
   and general** ("when X, do Y because Z"). If the failure was a one-off with no
   transferable rule, do NOT add noise — just note it in `progress.md` and stop.

3. **Append a lesson** to `$Q/LESSONS.md` in the standard format:
   ```
   ## L-NNNN — <one-line title>
   - when: <trigger situation>
   - do:   <corrective action>
   - why:  <failure it prevents>
   - learned: <ISO date>, from <objective-id>
   ```
   Use the next free `L-NNNN`.

4. **Check for duplicates / decay.** If a near-identical lesson exists, don't
   duplicate — strengthen the existing one's wording instead. If an existing
   lesson is now contradicted by what you learned, update or remove it.

5. **Log it:** append `LESSON <L-NNNN>: <title>` to `$Q/progress.md`.

## Rules
- Lessons must be concrete enough that following them changes behaviour next time.
- Never record blame or narrative — record a rule.
- Cap the file: if it exceeds ~30 lessons, prune the least-useful / stalest first.
