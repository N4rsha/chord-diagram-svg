import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import * as publicApi from "../src/index.js";
import {
  CHORD_QUALITIES,
  CHORD_ROOTS,
  VOICINGS,
  bestCapo,
  chordSlug,
  chordUrl,
  extractChords,
  isChord,
  renderChord,
  transposeSymbol,
  transposeText,
} from "../src/index.js";

test("all 510 built-in presets across guitar, ukulele, and piano validate and render SVG", () => {
  let total = 0;
  for (const instrument of ["guitar", "ukulele", "piano"]) {
    for (const root of CHORD_ROOTS) {
      for (const quality of CHORD_QUALITIES) {
        const symbol = `${root}${quality}`;
        const svg = renderChord(instrument, symbol);
        assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        assert.match(VOICINGS[instrument][symbol].uri, /^https:\/\/chordroot\.com\//);
        total++;
      }
    }
  }
  assert.equal(total, 510);
});

test("piano voicings preserve true enharmonic key spelling", () => {
  assert.deepEqual(VOICINGS.piano.Fm.notes, ["F", "Ab", "C"]);
  assert.deepEqual(VOICINGS.piano["C#m"].notes, ["C#", "E", "G#"]);
  assert.deepEqual(VOICINGS.piano.Db.notes, ["Db", "F", "Ab"]);

  const fmSvg = renderChord("piano", "Fm");
  assert.match(fmSvg, />Ab<\/text>/);
  assert.doesNotMatch(fmSvg, />G#<\/text>/);
});

test("chordSlug and chordUrl map enharmonic aliases to live canonical routes", () => {
  assert.equal(chordSlug("C"), "c-major");
  assert.equal(chordSlug("F#m"), "f-sharp-minor");
  assert.equal(chordSlug("Bb7"), "b-flat-7");
  assert.equal(chordSlug("Cmaj7"), "c-major-7");
  assert.equal(chordSlug("Cm7"), "c-minor-7");
  assert.equal(chordSlug("Csus2"), "c-sus2");
  assert.equal(chordSlug("Csus4"), "c-sus4");
  assert.equal(chordSlug("Cadd9"), "c-add9");
  assert.equal(chordSlug("Cdim"), "c-diminished");
  assert.equal(chordSlug("Caug"), "c-augmented");
  assert.equal(chordSlug("Db"), "c-sharp-major");
  assert.equal(chordUrl("ukulele", "G7"), "https://chordroot.com/ukulele/chords/g-7/");

  assert.throws(() => chordUrl("theremin", "C"), RangeError);
  assert.throws(() => renderChord("mandolin", "C"), RangeError);
  assert.throws(() => renderChord("guitar", "Hmaj9"), RangeError);
});

test("transposeSymbol, transposeText, extractChords, and bestCapo handle real sheets", () => {
  assert.equal(isChord("F#m7/C#"), true);
  assert.equal(isChord("Chorus"), false);
  assert.equal(transposeSymbol("D/F#", 3), "F/A");
  assert.equal(transposeSymbol("Fm/Ab", 2), "Gm/Bb");
  assert.equal(transposeSymbol("C", -1), "B");

  const sheet = "[Chorus]\n[Bb]Amazing [Eb]grace how [F]sweet the [Gm]sound\n| Bb Eb | F Gm |";
  const upTwo = transposeText(sheet, 2);
  assert.match(upTwo, /^\[Chorus\]\n\[C\]Amazing \[F\]grace how \[G\]sweet the \[Am\]sound/);
  assert.match(upTwo, /\| C F \| G Am \|$/);

  assert.deepEqual(extractChords(sheet), ["Bb", "Eb", "F", "Gm"]);

  const rec = bestCapo(["Bb", "Eb", "F", "Gm"]);
  assert.equal(rec.capo, 3);
  assert.deepEqual(rec.shapes, ["G", "C", "D", "Em"]);
  assert.equal(rec.barres, 0);

  assert.throws(() => transposeSymbol("C", 1.5), RangeError);
  assert.throws(() => transposeText(42, 2), TypeError);
  assert.throws(() => bestCapo([]), TypeError);
});

test("TypeScript declarations cover 100% of runtime exports", () => {
  const dts = readFileSync(resolve(import.meta.dirname, "../src/index.d.ts"), "utf8");
  for (const name of Object.keys(publicApi)) {
    assert.match(dts, new RegExp(`\\b${name}\\b`), `missing ${name} in src/index.d.ts`);
  }
});
