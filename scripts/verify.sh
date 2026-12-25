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

node -e '
const fs = require("node:fs");
const z = JSON.parse(fs.readFileSync(".zenodo.json", "utf8"));
const validTypes = new Set(["software","dataset","other","publication","publication-softwaredocumentation","publication-article","image","image-diagram","lesson","workflow","model"]);
if (z.upload_type && !validTypes.has(z.upload_type)) {
  throw new Error("Invalid Zenodo upload_type: " + z.upload_type);
}
for (const r of z.related_identifiers || []) {
  if (r.resource_type && !validTypes.has(r.resource_type)) {
    throw new Error("Invalid Zenodo related_identifiers.resource_type: " + r.resource_type);
  }
}
'
node --test test/*.test.mjs
node bin/chord-diagram-svg.js render guitar C >/dev/null
echo "verify: ok"
