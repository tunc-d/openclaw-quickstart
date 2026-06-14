# Progress log (append-only)

This file is an **append-only audit trail**. Never edit or delete past entries —
only append. Each entry is timestamped. The loop, the worker, and the gate all
write here so you can reconstruct exactly what happened while you were AFK.

Format: `### [ISO-8601 timestamp] <EVENT> <objective-id>: <detail>`

Common events: `START`, `STEP`, `EVIDENCE`, `DONE`, `BLOCKED`, `LESSON`,
`GATE-ERROR`, `SETUP`.

---

### [setup] SETUP: quickstart scaffolded. Loop is idle until an objective is approved.
