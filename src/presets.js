import { TUNINGS, fretSvg, pcOf, pianoSvg } from "./diagram.js";
import { EXTRA_SHAPES } from "./extra-voicings.js";

export const CHORD_ROOTS = Object.freeze([
  "C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb", "G", "G#", "Ab", "A", "A#", "Bb", "B",
]);

export const CHORD_QUALITIES = Object.freeze([
  "", "m", "7", "maj7", "m7", "sus2", "sus4", "add9", "dim", "aug",
]);

export const INSTRUMENTS = Object.freeze([
  "guitar", "ukulele", "piano", "mandolin", "banjo", "bass",
]);

const LETTERS = "CDEFGAB";
const NATURAL_PC = Object.freeze({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 });
const MAJOR_STEPS = Object.freeze([0, 2, 4, 5, 7, 9, 11]);
const SLUG_ROOT_BY_PC = Object.freeze([
  "c", "c-sharp", "d", "e-flat", "e", "f", "f-sharp", "g", "a-flat", "a", "b-flat", "b",
]);

const QUALITY_META = Object.freeze({
  "": Object.freeze({ slug: "major", name: "major", degrees: ["1", "3", "5"], semis: [0, 4, 7] }),
  m: Object.freeze({ slug: "minor", name: "minor", degrees: ["1", "b3", "5"], semis: [0, 3, 7] }),
  "7": Object.freeze({ slug: "7", name: "dominant 7th", degrees: ["1", "3", "5", "b7"], semis: [0, 4, 7, 10] }),
  maj7: Object.freeze({ slug: "major-7", name: "major 7th", degrees: ["1", "3", "5", "7"], semis: [0, 4, 7, 11] }),
  m7: Object.freeze({ slug: "minor-7", name: "minor 7th", degrees: ["1", "b3", "5", "b7"], semis: [0, 3, 7, 10] }),
  sus2: Object.freeze({ slug: "sus2", name: "suspended 2nd", degrees: ["1", "2", "5"], semis: [0, 2, 7] }),
  sus4: Object.freeze({ slug: "sus4", name: "suspended 4th", degrees: ["1", "4", "5"], semis: [0, 5, 7] }),
  add9: Object.freeze({ slug: "add9", name: "added 9th", degrees: ["1", "3", "5", "2"], semis: [0, 4, 7, 14] }),
  dim: Object.freeze({ slug: "diminished", name: "diminished", degrees: ["1", "b3", "b5"], semis: [0, 3, 6] }),
  aug: Object.freeze({ slug: "augmented", name: "augmented", degrees: ["1", "3", "#5"], semis: [0, 4, 8] }),
});

const QUALITY_ALIAS = Object.freeze({
  "": "",
  maj: "",
  m: "m",
  min: "m",
  "-": "m",
  "7": "7",
  maj7: "maj7",
  M7: "maj7",
  m7: "m7",
  min7: "m7",
  sus2: "sus2",
  sus4: "sus4",
  sus: "sus4",
  add9: "add9",
  dim: "dim",
  "°": "dim",
  aug: "aug",
  "+": "aug",
});

const OPEN_GUITAR = Object.freeze({
  C: { frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null], barre: null },
  C7: { frets: [null, 3, 2, 3, 1, 0], fingers: [null, 3, 2, 4, 1, null], barre: null },
  Cmaj7: { frets: [null, 3, 2, 0, 0, 0], fingers: [null, 3, 2, null, null, null], barre: null },
  Cadd9: { frets: [null, 3, 2, 0, 3, 0], fingers: [null, 2, 1, null, 3, null], barre: null },
  D: { frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2], barre: null },
  Dm: { frets: [null, null, 0, 2, 3, 1], fingers: [null, null, null, 2, 3, 1], barre: null },
  D7: { frets: [null, null, 0, 2, 1, 2], fingers: [null, null, null, 2, 1, 3], barre: null },
  Dmaj7: { frets: [null, null, 0, 2, 2, 2], fingers: [null, null, null, 1, 1, 1], barre: 2 },
  Dm7: { frets: [null, null, 0, 2, 1, 1], fingers: [null, null, null, 2, 1, 1], barre: 1 },
  Dsus2: { frets: [null, null, 0, 2, 3, 0], fingers: [null, null, null, 1, 3, null], barre: null },
  Dsus4: { frets: [null, null, 0, 2, 3, 3], fingers: [null, null, null, 1, 2, 3], barre: null },
  E: { frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null], barre: null },
  Em: { frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null], barre: null },
  E7: { frets: [0, 2, 0, 1, 0, 0], fingers: [null, 2, null, 1, null, null], barre: null },
  Emaj7: { frets: [0, 2, 1, 1, 0, 0], fingers: [null, 3, 1, 2, null, null], barre: null },
  Em7: { frets: [0, 2, 0, 0, 0, 0], fingers: [null, 2, null, null, null, null], barre: null },
  Esus4: { frets: [0, 2, 2, 2, 0, 0], fingers: [null, 2, 3, 4, null, null], barre: null },
  Eaug: { frets: [null, null, 2, 1, 1, 0], fingers: [null, null, 3, 1, 2, null], barre: null },
  G: { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3], barre: null },
  G7: { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, null, null, null, 1], barre: null },
  A: { frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null], barre: null },
  Am: { frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null], barre: null },
  A7: { frets: [null, 0, 2, 0, 2, 0], fingers: [null, null, 2, null, 3, null], barre: null },
  Amaj7: { frets: [null, 0, 2, 1, 2, 0], fingers: [null, null, 2, 1, 3, null], barre: null },
  Am7: { frets: [null, 0, 2, 0, 1, 0], fingers: [null, null, 2, null, 1, null], barre: null },
  Asus2: { frets: [null, 0, 2, 2, 0, 0], fingers: [null, null, 1, 2, null, null], barre: null },
  Asus4: { frets: [null, 0, 2, 2, 3, 0], fingers: [null, null, 1, 2, 3, null], barre: null },
  Aadd9: { frets: [null, 0, 2, 4, 2, 0], fingers: [null, null, 1, 3, 2, null], barre: null },
  Adim: { frets: [null, 0, 1, 2, 1, null], fingers: [null, null, 1, 3, 2, null], barre: null },
  B7: { frets: [null, 2, 1, 2, 0, 2], fingers: [null, 2, 1, 3, null, 4], barre: null },
});

const OPEN_UKULELE = Object.freeze({
  C: { frets: [0, 0, 0, 3], fingers: [null, null, null, 3], barre: null },
  C7: { frets: [0, 0, 0, 1], fingers: [null, null, null, 1], barre: null },
  Cmaj7: { frets: [0, 0, 0, 2], fingers: [null, null, null, 2], barre: null },
  Csus2: { frets: [0, 2, 3, 3], fingers: [null, 1, 2, 3], barre: null },
  Csus4: { frets: [0, 0, 1, 3], fingers: [null, null, 1, 3], barre: null },
  Cadd9: { frets: [0, 2, 0, 3], fingers: [null, 1, null, 2], barre: null },
  Caug: { frets: [1, 0, 0, 3], fingers: [1, null, null, 4], barre: null },
  D: { frets: [2, 2, 2, 0], fingers: [1, 2, 3, null], barre: null },
  Dm: { frets: [2, 2, 1, 0], fingers: [2, 3, 1, null], barre: null },
  Em: { frets: [0, 4, 3, 2], fingers: [null, 3, 2, 1], barre: null },
  E7: { frets: [1, 2, 0, 2], fingers: [1, 2, null, 3], barre: null },
  F: { frets: [2, 0, 1, 0], fingers: [2, null, 1, null], barre: null },
  G: { frets: [0, 2, 3, 2], fingers: [null, 1, 3, 2], barre: null },
  G7: { frets: [0, 2, 1, 2], fingers: [null, 2, 1, 3], barre: null },
  A: { frets: [2, 1, 0, 0], fingers: [2, 1, null, null], barre: null },
  Am: { frets: [2, 0, 0, 0], fingers: [2, null, null, null], barre: null },
  A7: { frets: [0, 1, 0, 0], fingers: [null, 1, null, null], barre: null },
  Am7: { frets: [0, 0, 0, 0], fingers: [null, null, null, null], barre: null },
});

export function parseChordSymbol(symbol) {
  if (typeof symbol !== "string" || symbol.trim().length === 0) {
    throw new TypeError("chord symbol must be a non-empty string");
  }
  const match = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(symbol.trim());
  if (!match || !(match[2] in QUALITY_ALIAS)) {
    throw new RangeError(`unsupported chord symbol: ${symbol}`);
  }
  return { root: match[1], quality: QUALITY_ALIAS[match[2]], bass: match[3] || null };
}

export function chordSlug(symbol) {
  const { root, quality } = parseChordSymbol(symbol);
  return `${SLUG_ROOT_BY_PC[pcOf(root)]}-${QUALITY_META[quality].slug}`;
}

export function chordUrl(instrument, symbol) {
  if (!INSTRUMENTS.includes(instrument)) {
    throw new RangeError(`unsupported instrument: ${String(instrument)}`);
  }
  return `https://chordroot.com/${instrument}/chords/${chordSlug(symbol)}/`;
}

function spellTone(root, degree) {
  const [, acc, num] = /^([b#]?)([1-7])$/.exec(degree);
  const offset = MAJOR_STEPS[Number(num) - 1] + (acc === "#" ? 1 : acc === "b" ? -1 : 0);
  const letter = LETTERS[(LETTERS.indexOf(root[0]) + Number(num) - 1) % 7];
  let shift = (pcOf(root) + offset - NATURAL_PC[letter] + 24) % 12;
  if (shift > 6) shift -= 12;
  if (Math.abs(shift) > 2) return CHORD_ROOTS.find((r) => pcOf(r) === (pcOf(root) + offset) % 12);
  return letter + (shift > 0 ? "#".repeat(shift) : "b".repeat(-shift));
}

function buildGuitarShape(rootPc, quality, key) {
  if (OPEN_GUITAR[key]) return OPEN_GUITAR[key];
  const eShift = (rootPc - 4 + 12) % 12 || 12;
  const aShift = (rootPc - 9 + 12) % 12 || 12;
  if (quality === "dim") {
    return { frets: [null, aShift, aShift + 1, aShift + 2, aShift + 1, null], fingers: [null, 1, 2, 4, 3, null], barre: null };
  }
  if (quality === "aug") {
    return { frets: [null, null, eShift + 2, eShift + 1, eShift + 1, eShift], fingers: [null, null, 4, 2, 3, 1], barre: null };
  }
  if (quality === "maj7") {
    return { frets: [null, aShift, aShift + 2, aShift + 1, aShift + 2, aShift], fingers: [null, 1, 3, 2, 4, 1], barre: aShift };
  }
  if (quality === "sus2") {
    return { frets: [null, aShift, aShift + 2, aShift + 2, aShift, aShift], fingers: [null, 1, 3, 4, 1, 1], barre: aShift };
  }
  if (quality === "add9") {
    return { frets: [null, aShift, aShift + 2, aShift + 4, aShift + 2, aShift], fingers: [null, 1, 2, 4, 3, 1], barre: aShift };
  }
  if (aShift < eShift) {
    if (quality === "") return { frets: [null, aShift, aShift + 2, aShift + 2, aShift + 2, aShift], fingers: [null, 1, 2, 3, 4, 1], barre: aShift };
    if (quality === "m") return { frets: [null, aShift, aShift + 2, aShift + 2, aShift + 1, aShift], fingers: [null, 1, 3, 4, 2, 1], barre: aShift };
    if (quality === "7") return { frets: [null, aShift, aShift + 2, aShift, aShift + 2, aShift], fingers: [null, 1, 2, 1, 3, 1], barre: aShift };
    if (quality === "m7") return { frets: [null, aShift, aShift + 2, aShift, aShift + 1, aShift], fingers: [null, 1, 3, 1, 2, 1], barre: aShift };
    if (quality === "sus4") return { frets: [null, aShift, aShift + 2, aShift + 2, aShift + 3, aShift], fingers: [null, 1, 2, 3, 4, 1], barre: aShift };
  }
  if (quality === "") return { frets: [eShift, eShift + 2, eShift + 2, eShift + 1, eShift, eShift], fingers: [1, 3, 4, 2, 1, 1], barre: eShift };
  if (quality === "m") return { frets: [eShift, eShift + 2, eShift + 2, eShift, eShift, eShift], fingers: [1, 3, 4, 1, 1, 1], barre: eShift };
  if (quality === "7") return { frets: [eShift, eShift + 2, eShift, eShift + 1, eShift, eShift], fingers: [1, 3, 1, 2, 1, 1], barre: eShift };
  if (quality === "m7") return { frets: [eShift, eShift + 2, eShift, eShift, eShift, eShift], fingers: [1, 3, 1, 1, 1, 1], barre: eShift };
  return { frets: [eShift, eShift + 2, eShift + 2, eShift + 2, eShift, eShift], fingers: [1, 2, 3, 4, 1, 1], barre: eShift };
}

function buildUkuleleShape(rootPc, quality, key) {
  if (OPEN_UKULELE[key]) return OPEN_UKULELE[key];
  const cShift = rootPc || 12;
  const aShift = (rootPc - 9 + 12) % 12 || 12;
  if (quality === "dim") {
    const bShift = (rootPc - 11 + 12) % 12;
    return { frets: [4 + bShift, 2 + bShift, 1 + bShift, 2 + bShift], fingers: [4, 2, 1, 3], barre: null };
  }
  if (quality === "m") return { frets: [aShift + 2, aShift, aShift, aShift], fingers: [3, 1, 1, 1], barre: aShift };
  if (quality === "m7") return { frets: [aShift, aShift, aShift, aShift], fingers: [1, 1, 1, 1], barre: aShift };
  if (quality === "7") return { frets: [cShift, cShift, cShift, cShift + 1], fingers: [1, 1, 1, 2], barre: cShift };
  if (quality === "maj7") return { frets: [cShift, cShift, cShift, cShift + 2], fingers: [1, 1, 1, 3], barre: cShift };
  if (quality === "sus2") return { frets: [cShift, cShift + 2, cShift + 3, cShift + 3], fingers: [1, 2, 3, 4], barre: null };
  if (quality === "sus4") return { frets: [cShift, cShift, cShift + 1, cShift + 3], fingers: [1, 1, 2, 4], barre: cShift };
  if (quality === "add9") return { frets: [cShift, cShift + 2, cShift, cShift + 3], fingers: [1, 2, 1, 4], barre: cShift };
  if (quality === "aug") return { frets: [cShift + 1, cShift, cShift, cShift + 3], fingers: [2, 1, 1, 4], barre: cShift };
  return { frets: [cShift, cShift, cShift, cShift + 3], fingers: [1, 1, 1, 4], barre: cShift };
}

function freezeEntry(obj) {
  for (const val of Object.values(obj)) {
    if (Array.isArray(val)) Object.freeze(val);
  }
  return Object.freeze(obj);
}

function createVoicings() {
  const guitar = {};
  const ukulele = {};
  const piano = {};
  const mandolin = {};
  const banjo = {};
  const bass = {};
  const extras = { mandolin, banjo, bass };
  for (const root of CHORD_ROOTS) {
    const rootPc = pcOf(root);
    for (const quality of CHORD_QUALITIES) {
      const symbol = `${root}${quality}`;
      const meta = QUALITY_META[quality];
      const canonical = `${ CHORD_ROOTS.find((r) => !r.includes("#") && !r.includes("b") && pcOf(r) === rootPc) || root }${quality}`;
      const gBase = buildGuitarShape(rootPc, quality, canonical);
      const uBase = buildUkuleleShape(rootPc, quality, canonical);
      guitar[symbol] = freezeEntry({
        frets: [...gBase.frets],
        fingers: [...gBase.fingers],
        barre: gBase.barre,
        rootPc,
        label: `${root} ${meta.name} on guitar`,
        uri: chordUrl("guitar", symbol),
      });
      ukulele[symbol] = freezeEntry({
        frets: [...uBase.frets],
        fingers: [...uBase.fingers],
        barre: uBase.barre,
        rootPc,
        label: `${root} ${meta.name} on ukulele`,
        uri: chordUrl("ukulele", symbol),
      });
      const baseMidi = 60 + rootPc;
      piano[symbol] = freezeEntry({
        keys: meta.semis.map((s) => baseMidi + s),
        notes: meta.degrees.map((deg) => spellTone(root, deg)),
        rootPc,
        label: `${root} ${meta.name} on piano`,
        uri: chordUrl("piano", symbol),
      });
      for (const instrument of ["mandolin", "banjo", "bass"]) {
        const [frets, fingers, barre] = EXTRA_SHAPES[instrument][`${rootPc}:${quality}`];
        extras[instrument][symbol] = freezeEntry({
          frets: [...frets],
          fingers: [...fingers],
          barre,
          rootPc,
          label: `${root} ${meta.name} on ${instrument}`,
          uri: chordUrl(instrument, symbol),
        });
      }
    }
  }
  return Object.freeze({
    guitar: Object.freeze(guitar),
    ukulele: Object.freeze(ukulele),
    piano: Object.freeze(piano),
    mandolin: Object.freeze(mandolin),
    banjo: Object.freeze(banjo),
    bass: Object.freeze(bass),
  });
}

export const VOICINGS = createVoicings();

export function hasPresetVoicing(instrument, symbol) {
  const table = VOICINGS[instrument];
  if (!table || typeof symbol !== "string") return false;
  const match = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(symbol.trim());
  if (!match || !(match[2] in QUALITY_ALIAS)) return false;
  return Boolean(table[`${match[1]}${QUALITY_ALIAS[match[2]]}`]);
}

export function renderChord(instrument, symbol, options = {}) {
  if (typeof options !== "object" || options === null) {
    throw new TypeError("options must be an object");
  }
  const table = VOICINGS[instrument];
  if (!table) {
    throw new RangeError(`preset voicings support guitar, ukulele, piano, mandolin, banjo, or bass (got ${String(instrument)})`);
  }
  const { root, quality } = parseChordSymbol(symbol);
  const preset = table[`${root}${quality}`];
  if (!preset) {
    throw new RangeError(`no preset voicing for ${symbol} on ${instrument}`);
  }
  if (instrument === "piano") {
    return pianoSvg({ ...preset, ...options });
  }
  return fretSvg({ ...preset, open: TUNINGS[instrument].open, ...options });
}
