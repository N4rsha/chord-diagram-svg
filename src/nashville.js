import { pcOf } from "./diagram.js";

const ROOTS = Object.freeze(["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]);
const LETTERS = "CDEFGAB";
const MAJOR_STEPS = Object.freeze([0, 2, 4, 5, 7, 9, 11]);
const NATURAL = Object.freeze({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 });
const DEGREE_AT_OFFSET = Object.freeze({
  0: "1",
  1: "b2",
  2: "2",
  3: "b3",
  4: "3",
  5: "4",
  6: "b5",
  7: "5",
  8: "b6",
  9: "6",
  10: "b7",
  11: "7",
});

const VALID_SUFFIX = /^(?:m|min|-|maj7|M7|m7|min7|7|6|9|11|13|sus2|sus4|sus|add9|dim|dim7|°|aug|\+|5)?$/;

export function parseKey(text) {
  if (typeof text !== "string") {
    throw new TypeError("key must be a string such as 'G' or 'F#m'");
  }
  const match = /^([A-G][#b]?)(m?)$/.exec(text.trim());
  if (!match) {
    throw new RangeError(`unrecognized key signature: ${text}`);
  }
  return { tonic: match[1], minor: match[2] === "m" };
}

export function spellDegree(tonic, label) {
  if (typeof tonic !== "string" || !/^[A-G][#b]?$/.test(tonic)) {
    throw new TypeError(`invalid tonic note: ${String(tonic)}`);
  }
  const match = /^([b#]?)([1-7])$/.exec(String(label));
  if (!match) {
    throw new RangeError(`invalid scale degree label: ${String(label)}`);
  }
  const [, accidental, number] = match;
  const semitones = MAJOR_STEPS[Number(number) - 1] + (accidental === "#" ? 1 : accidental === "b" ? -1 : 0);
  const letter = LETTERS[(LETTERS.indexOf(tonic[0]) + Number(number) - 1) % 7];
  let shift = (pcOf(tonic) + semitones - NATURAL[letter] + 12) % 12;
  if (shift > 6) shift -= 12;
  if (shift === 0) return letter;
  if (Math.abs(shift) > 1) return ROOTS[(pcOf(tonic) + semitones + 12) % 12];
  return letter + (shift > 0 ? "#" : "b");
}

function parseChordToken(token) {
  const match = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(token);
  if (!match) return null;
  const [, root, suffix, bass] = match;
  if (!VALID_SUFFIX.test(suffix)) return null;
  return { root, suffix, bass: bass || null };
}

function degreeForNote(note, tonicPc) {
  const offset = (pcOf(note) - tonicPc + 12) % 12;
  return DEGREE_AT_OFFSET[offset];
}

function formatNashvilleChord(parsed, tonicPc) {
  const deg = degreeForNote(parsed.root, tonicPc);
  const startsDigit = /^\d/.test(parsed.suffix);
  const body = startsDigit ? `${deg}(${parsed.suffix})` : `${deg}${parsed.suffix}`;
  if (!parsed.bass) return body;
  return `${body}/${degreeForNote(parsed.bass, tonicPc)}`;
}

function resolveNumberingTonic(parsedKey, minorFrom) {
  if (minorFrom !== "tonic" && minorFrom !== "relative") {
    throw new RangeError("minorFrom must be 'tonic' or 'relative'");
  }
  return parsedKey.minor && minorFrom === "relative" ? spellDegree(parsedKey.tonic, "b3") : parsedKey.tonic;
}

function mapTokens(text, mapper) {
  if (typeof text !== "string") {
    throw new TypeError("chart text must be a string");
  }
  const skipped = [];
  let converted = 0;
  const out = text.replace(/\S+/g, (token) => {
    if (/^[|:]+$/.test(token)) return token;
    const [, before, core, after] = /^(\|*)(.*?)(\|*)$/.exec(token);
    const result = core ? mapper(core) : null;
    if (!result) {
      if (!skipped.includes(token)) skipped.push(token);
      return token;
    }
    converted++;
    return before + result + after;
  });
  return { text: out, skipped, converted };
}

export function convertChordsToNashville(text, { key, minorFrom = "tonic" } = {}) {
  const parsedKey = parseKey(key);
  const tonicPc = pcOf(resolveNumberingTonic(parsedKey, minorFrom));
  return mapTokens(text, (token) => {
    const parsed = parseChordToken(token);
    return parsed ? formatNashvilleChord(parsed, tonicPc) : null;
  });
}

export function convertNashvilleToChords(text, { key, minorFrom = "tonic" } = {}) {
  const parsedKey = parseKey(key);
  const tonic = resolveNumberingTonic(parsedKey, minorFrom);
  return mapTokens(text, (token) => {
    const match = /^([b#]?[1-7])(.*?)(?:\/([b#]?[1-7]))?$/.exec(token);
    if (!match) return null;
    const [, degree, rest, bass] = match;
    const wrapped = /^\((\d+)\)(.*)$/.exec(rest);
    const suffix = wrapped ? wrapped[1] + wrapped[2] : rest;
    if (!VALID_SUFFIX.test(suffix)) return null;
    return spellDegree(tonic, degree) + suffix + (bass ? `/${spellDegree(tonic, bass)}` : "");
  });
}
