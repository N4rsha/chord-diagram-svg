import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as publicApi from "../src/index.js";
import {
  CHORD_QUALITIES,
  CHORD_ROOTS,
  INSTRUMENTS,
  TUNINGS,
  VOICINGS,
  bestCapo,
  chordSlug,
  chordUrl,
  extractChords,
  isChord,
  renderChord,
  transposeSymbol,
  transposeText,
  validateFretboardShape,
} from "../src/index.js";

test("all 1020 built-in presets across all six instruments are frozen, validate, and render SVG", () => {
  let total = 0;
  for (const instrument of INSTRUMENTS) {
    for (const root of CHORD_ROOTS) {
      for (const quality of CHORD_QUALITIES) {
        const symbol = `${root}${quality}`;
        const preset = VOICINGS[instrument][symbol];
        assert.equal(Object.isFrozen(preset), true);
        if (preset.frets) {
          assert.equal(Object.isFrozen(preset.frets), true);
          assert.equal(Object.isFrozen(preset.fingers), true);
        }
        const svg = renderChord(instrument, symbol);
        assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        assert.match(preset.uri, /^https:\/\/chordroot\.com\//);
        total++;
      }
    }
  }
  assert.equal(total, 1020);
});

test("mandolin, banjo, and bass presets pass validateFretboardShape and render valid SVG", () => {
  for (const instrument of ["mandolin", "banjo", "bass"]) {
    assert.equal(Object.keys(VOICINGS[instrument]).length, 170);
    for (const root of CHORD_ROOTS) {
      for (const quality of CHORD_QUALITIES) {
        const symbol = `${root}${quality}`;
        const preset = VOICINGS[instrument][symbol];
        validateFretboardShape({
          frets: preset.frets,
          fingers: preset.fingers,
          barre: preset.barre,
          open: TUNINGS[instrument].open,
          rootPc: preset.rootPc,
          label: preset.label,
        });
        const svg = renderChord(instrument, symbol);
        assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        assert.match(svg, new RegExp(`aria-label="${preset.label}"`));
      }
    }
  }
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
  assert.equal(chordUrl("mandolin", "G"), "https://chordroot.com/mandolin/chords/g-major/");
  assert.equal(chordUrl("banjo", "C"), "https://chordroot.com/banjo/chords/c-major/");
  assert.equal(chordUrl("bass", "Am"), "https://chordroot.com/bass/chords/a-minor/");

  assert.throws(() => chordUrl("theremin", "C"), RangeError);
  assert.throws(
    () => renderChord("theremin", "C"),
    (err) => err instanceof RangeError && /guitar, ukulele, piano, mandolin, banjo, or bass/.test(err.message),
  );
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
  const dts = readFileSync(new URL("../src/index.d.ts", import.meta.url), "utf8");
  for (const name of Object.keys(publicApi)) {
    assert.match(dts, new RegExp(`\\b${name}\\b`), `missing ${name} in src/index.d.ts`);
  }
});
