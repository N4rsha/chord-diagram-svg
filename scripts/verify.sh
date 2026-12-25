#!/bin/sh
set -e
cd "$(dirname "$0")/.."

chmod +x bin/chord-diagram-svg.js
node scripts/build-assets.mjs

if [ -x "$HOME/.local/bin/layer-graph" ]; then
  "$HOME/.local/bin/layer-graph" . /tmp/chord-diagram-svg-layer-graph.html --strict --json >/dev/null
fi
if [ -x "$HOME/.claude/bin/quality-gate" ]; then
  "$HOME/.claude/bin/quality-gate" --root .
fi

if grep -RInE 'import\.meta\.dirname|Claude|Anthropic|OpenAI|ChatGPT|DeepSeek|Gemini|Gemma|Antigravity|Codex|Co-Authored-By|oaicite|turn0search0|contentReference' \
  src bin test README.md package.json jsr.json .zenodo.json CITATION.cff .github 2>/dev/null; then
  echo "verify: banned Node20-only or signature token detected" >&2
  exit 1
fi

node --test test/*.test.mjs
node bin/chord-diagram-svg.js render guitar C >/dev/null
echo "verify: ok"
