#!/bin/sh
# Worked example: every agent has a knowledge folder with docs/ and examples/, and a model line.
for f in .claude/agents/*.md; do
  id=$(basename "$f" .md)
  grep -q '^model:' "$f" || echo "missing model: $id"
  [ -d "knowledge/$id/docs" ] && [ -d "knowledge/$id/examples" ] || echo "missing knowledge: $id"
done
echo "checked $(ls .claude/agents | wc -l) agents"
