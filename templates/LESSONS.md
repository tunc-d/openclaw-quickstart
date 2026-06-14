# Lessons learned (self-improvement memory)

The worker reads this file at the **top of every tick** and must apply anything
relevant before acting. New lessons are appended by the **retrospective** skill
after a failure or a stall — this is how the agent "learns from mistakes" without
retraining.

Keep lessons **short, concrete, and actionable** ("when X, do Y because Z"). A
lesson that isn't actionable is noise — don't add it. Prune lessons that stop
being true.

Format per lesson:
```
## L-NNNN — <one-line title>
- when: <the situation/trigger>
- do:   <the corrective action>
- why:  <the failure it prevents>
- learned: <ISO date>, from <objective-id or context>
```

---

## L-0001 — Prove "done" with a command, never by assertion
- when: about to mark an objective complete
- do:   run every Definition-of-Done check and confirm each exits 0; record the output as evidence
- why:  prevents the classic failure of declaring success on work that didn't actually happen
- learned: seeded with setup
