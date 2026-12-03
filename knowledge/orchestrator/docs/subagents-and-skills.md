# Claude Code subagents and skills
**Sources:** https://code.claude.com/docs/en/sub-agents · https://code.claude.com/docs/en/skills

- Project subagents are Markdown files in `.claude/agents/`, with YAML frontmatter (`name`, `description`, `tools`, `model`, `skills`) and a system prompt in the body.
- Each subagent has its own context window. `model:` picks opus, sonnet or haiku per agent.
- Skills live in `.claude/skills/<name>/SKILL.md` (frontmatter `name`, `description`). The `skills:` field in an agent file preloads them.
- Agents created during a session load when a **new** session starts.
