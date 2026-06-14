# Model policy

The agent **reads this file** and applies the right model per task via the
`--model` flag (on cron jobs, isolated turns, sub-agents). The agent does **NOT**
rewrite `~/.openclaw/openclaw.json` — model choice is a per-task decision driven
by this table, which keeps behaviour predictable on a smaller base model.

> Fill the right-hand column with the model ids you actually configured during
> OpenClaw onboarding (run `openclaw models list` to see what's available). The
> ids below are placeholders — replace them, don't assume.

| Task type | When to use | Model id (EDIT ME) |
|-----------|-------------|--------------------|
| **default / orchestration** | normal worker ticks, planning, routing | `REPLACE_default` |
| **hard reasoning** | tricky design, debugging, refactors, ambiguous specs | `REPLACE_strong` |
| **cheap / bulk** | summaries, formatting, routine edits, log digests | `REPLACE_cheap` |
| **long context** | reading large files / many docs at once | `REPLACE_longctx` |

## Rules
1. Default every task to the **default** model. Escalate to **hard reasoning**
   only when a step is genuinely ambiguous or has failed once.
2. Use **cheap/bulk** for anything mechanical (rendering, summarizing, digests).
3. Never pick a model not listed here. If none fits, use **default** and note it
   in the progress log.
4. If a model id here is wrong/unavailable, **stop and ask the human** — do not
   guess an id, and do not edit `openclaw.json` to "fix" it.

## How to apply
- Cron/isolated turn: `openclaw cron create ... --model <id>`
- One-off heavy sub-task: spawn an isolated turn with `--model <hard-reasoning id>`.
