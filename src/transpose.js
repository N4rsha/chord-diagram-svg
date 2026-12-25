import { pcOf } from "./diagram.js";
import { VOICINGS, parseChordSymbol } from "./presets.js";

const SHARP_NOTES = Object.freeze(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]);
const FLAT_NOTES = Object.freeze(["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]);
const FLAT_PC_PREF = new Set([5, 10, 3, 8, 1, 6]);

const CHORD_TOKEN_RE =
  /^([A-G][#b]?)(m|min|-|maj7|M7|m7|min7|7|6|9|11|13|sus2|sus4|sus|add9|dim7|dim|°|aug|\+|5)?(?:\/([A-G][#b]?))?$/;

export function isChord(token) {
  if (typeof token !== "string") return false;
  const trimmed = token.trim();
  return trimmed.length > 0 && CHORD_TOKEN_RE.test(trimmed);
}

function chooseAccidentalFamily(note, shiftedPc, forceFlats) {
  if (forceFlats !== null) {
    return forceFlats ? FLAT_NOTES[shiftedPc] : SHARP_NOTES[shiftedPc];
  }
  const prefersFlats = note.includes("b") || (!note.includes("#") && FLAT_PC_PREF.has(shiftedPc));
  return prefersFlats ? FLAT_NOTES[shiftedPc] : SHARP_NOTES[shiftedPc];
}

export function transposeSymbol(symbol, semitones) {
  if (typeof symbol !== "string" || symbol.trim().length === 0) {
    throw new TypeError("chord symbol must be a non-empty string");
  }
  if (!Number.isInteger(semitones)) {
    throw new RangeError("semitones must be an integer");
  }
  const match = CHORD_TOKEN_RE.exec(symbol.trim());
  if (!match) {
    throw new RangeError(`invalid chord symbol: ${symbol}`);
  }
  const [, root, suffix = "", bass = ""] = match;
  const nextRootPc = (((pcOf(root) + semitones) % 12) + 12) % 12;
  const hasFlat = root.includes("b") || bass.includes("b");
  const hasSharp = root.includes("#") || bass.includes("#");
  const forceFlats = hasFlat && !hasSharp ? true : hasSharp && !hasFlat ? false : null;
  const nextRoot = chooseAccidentalFamily(root, nextRootPc, forceFlats);
  if (!bass) return `${nextRoot}${suffix}`;

  const isMinor = /^(?:m|min|-)(?!aj)/.test(suffix);
  const minorFlatKey = isMinor && ["C", "D", "F", "G"].includes(nextRoot);
  const bassPref =
    forceFlats !== null ? forceFlats : nextRoot.includes("b") || nextRoot === "F" || minorFlatKey;
  const nextBassPc = (((pcOf(bass) + semitones) % 12) + 12) % 12;
  const nextBass = chooseAccidentalFamily(bass, nextBassPc, bassPref);
  return `${nextRoot}${suffix}/${nextBass}`;
}

function isChordOnlyLine(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const meaningful = tokens.filter((tok) => !/^[|:/.()-]+$/.test(tok));
  return meaningful.length > 0 && meaningful.every((tok) => isChord(tok.replace(/^[|:(]+|[|:),]+$/g, "")));
}

function transposeChordLine(line, semitones) {
  return line.replace(/\S+/g, (raw) => {
    const [, pre, core, post] = /^([|:(]*)(.*?)([|:),]*)$/.exec(raw);
    if (!core || !isChord(core)) return raw;
    return `${pre}${transposeSymbol(core, semitones)}${post}`;
  });
}

export function transposeText(text, semitones) {
  if (typeof text !== "string") {
    throw new TypeError("sheet text must be a string");
  }
  if (!Number.isInteger(semitones)) {
    throw new RangeError("semitones must be an integer");
  }
  return text
    .split("\n")
    .map((line) => {
      if (line.includes("[")) {
        return line.replace(/\[([^\]]+)\]/g, (full, inner) => {
          const clean = inner.trim();
          return isChord(clean) ? `[${transposeSymbol(clean, semitones)}]` : full;
        });
      }
      return isChordOnlyLine(line) ? transposeChordLine(line, semitones) : line;
    })
    .join("\n");
}

export function extractChords(text) {
  if (typeof text !== "string") {
    throw new TypeError("sheet text must be a string");
  }
  const seen = [];
  const pushUnique = (chord) => {
    if (!seen.includes(chord)) seen.push(chord);
  };
  for (const line of text.split("\n")) {
    if (line.includes("[")) {
      for (const match of line.matchAll(/\[([^\]]+)\]/g)) {
        const clean = match[1].trim();
        if (isChord(clean)) pushUnique(clean);
      }
    } else if (isChordOnlyLine(line)) {
      for (const raw of line.trim().split(/\s+/)) {
        const core = raw.replace(/^[|:(]+|[|:),]+$/g, "");
        if (isChord(core)) pushUnique(core);
      }
    }
  }
  return seen;
}

export function bestCapo(symbols) {
  if (!Array.isArray(symbols) || symbols.length === 0) {
    throw new TypeError("symbols must be a non-empty array of chord strings");
  }
  let best = null;
  for (let capo = 0; capo <= 7; capo++) {
    const shapes = symbols.map((sym) => transposeSymbol(sym, -capo));
    let barres = 0;
    for (const shaped of shapes) {
      const { root, quality } = parseChordSymbol(shaped);
      const preset = VOICINGS.guitar[`${root}${quality}`];
      if (!preset || preset.barre !== null) barres++;
    }
    if (!best || barres < best.barres) {
      best = { capo, shapes, barres };
    }
  }
  return best;
}
