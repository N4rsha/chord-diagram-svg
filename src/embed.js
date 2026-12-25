import { VOICINGS, chordUrl, hasPresetVoicing, parseChordSymbol, renderChord } from "./presets.js";
import { extractChords, isChord, transposeText } from "./transpose.js";
import { escapeXml } from "./validate.js";

function renderHeaderCard(instrument, chord, { linkVoicings, mirrored }) {
  if (!hasPresetVoicing(instrument, chord)) return "";
  const { root, quality } = parseChordSymbol(chord);
  const key = `${root}${quality}`;
  const table = VOICINGS[instrument];
  if (!table || !table[key]) return "";
  const svg = renderChord(instrument, key, { mirrored, scale: 0.85 });
  const safeName = escapeXml(chord);
  const caption = linkVoicings
    ? `<a href="${escapeXml(chordUrl(instrument, key))}">${safeName}</a>`
    : safeName;
  return `<figure class="chord-card">${svg}<figcaption>${caption}</figcaption></figure>`;
}

function renderBracketLine(line) {
  if (!line.includes("[")) {
    return `<div class="chord-line">${escapeXml(line)}</div>`;
  }
  const segments = [];
  let cursor = 0;
  for (const match of line.matchAll(/\[([^\]]+)\]([^\[]*)/g)) {
    if (match.index > cursor) {
      const lead = line.slice(cursor, match.index);
      segments.push(`<span class="chord-pair"><span class="lyric">${escapeXml(lead)}</span></span>`);
    }
    const token = match[1].trim();
    const tail = match[2] || "";
    if (isChord(token)) {
      segments.push(
        `<span class="chord-pair"><sup class="chord">${escapeXml(token)}</sup><span class="lyric">${escapeXml(tail)}</span></span>`,
      );
    } else {
      segments.push(`<span class="section-tag">${escapeXml(`[${token}]${tail}`)}</span>`);
    }
    cursor = match.index + match[0].length;
  }
  if (segments.length === 0) {
    return `<div class="chord-line">${escapeXml(line)}</div>`;
  }
  return `<div class="chord-line">${segments.join("")}</div>`;
}

export function renderChordProHtml(
  text,
  { instrument = "guitar", transpose = 0, linkVoicings = true, mirrored = false } = {},
) {
  if (typeof text !== "string") {
    throw new TypeError("ChordPro text must be a string");
  }
  const shifted = transpose === 0 ? text : transposeText(text, transpose);
  const chords = extractChords(shifted);
  const cards = [];
  for (const chord of chords) {
    const card = renderHeaderCard(instrument, chord, { linkVoicings, mirrored });
    if (card) cards.push(card);
  }
  const header = cards.length > 0 ? `<div class="chord-strip">${cards.join("")}</div>` : "";
  const body = shifted.split("\n").map(renderBracketLine).join("");
  return `<section class="chord-sheet">${header}<div class="chord-lyrics">${body}</div></section>`;
}

export function upgradeChordLinks(root = globalThis.document) {
  if (!root || typeof root.querySelectorAll !== "function") {
    throw new TypeError("root must expose querySelectorAll");
  }
  const anchors = Array.from(root.querySelectorAll("a[data-chord]"));
  let upgraded = 0;
  for (const anchor of anchors) {
    const spec = typeof anchor.getAttribute === "function" ? anchor.getAttribute("data-chord") : anchor.dataset?.chord;
    if (!spec || anchor.dataset?.chordUpgraded === "true") continue;
    const parts = spec.includes(":") ? spec.split(":") : ["guitar", spec];
    const [instrument, symbol] = parts.map((s) => s.trim());
    const mirrored =
      (typeof anchor.getAttribute === "function" && anchor.getAttribute("data-lefty") === "true") ||
      anchor.dataset?.lefty === "true";
    const svg = renderChord(instrument, symbol, { scale: 0.75, mirrored });
    if (typeof anchor.insertAdjacentHTML === "function") {
      anchor.insertAdjacentHTML("beforeend", svg);
    } else if ("innerHTML" in anchor) {
      anchor.innerHTML = `${anchor.innerHTML}${svg}`;
    }
    if (anchor.dataset) anchor.dataset.chordUpgraded = "true";
    upgraded++;
  }
  return upgraded;
}
