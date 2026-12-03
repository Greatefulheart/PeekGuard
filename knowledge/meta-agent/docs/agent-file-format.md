# Agent and skill file format
**Sources:** https://code.claude.com/docs/en/sub-agents · https://code.claude.com/docs/en/skills

```markdown
---
name: opencv-expert
description: When to use this agent (the orchestrator reads this to route work)
tools: Read, Write, Edit, Bash
model: opus
skills:
  - opencv-js-pipeline
---
System prompt: personality, job, and the "Before you answer" rule.
```
Skill: `.claude/skills/<name>/SKILL.md` with `name` and `description` frontmatter, then instructions.
