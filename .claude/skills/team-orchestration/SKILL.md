---
name: team-orchestration
description: Plan work across expert agents, run independent experts in parallel, route hand-offs and peer reviews, and keep docs/handoff-log.md.
---

# team-orchestration

1. Break the request into parts and map each part to one owning expert (see docs/expert-roster.md).
2. Draw the dependency order. Launch every expert whose inputs are ready **at the same time**; wait only for real dependencies.
3. Every deliverable gets a peer review from a different expert before it is accepted (e.g. Forge reviews Iris's pipeline for memory; Shield reviews anything that stores data).
4. Experts never talk directly: all hand-offs go through the orchestrator and are logged in docs/handoff-log.md as `from → to: what`.
5. Finish with a summary: who did what, where work was handed over, what was rejected and fixed.

Used by: orchestrator, meta-agent.
