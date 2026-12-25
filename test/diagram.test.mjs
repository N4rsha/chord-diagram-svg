import assert from "node:assert/strict";
import test from "node:test";
import {
  TUNINGS,
  WOODS,
  fretSvg,
  fretboardSvg,
  pcOf,
  pianoSvg,
  scaleBoardSvg,
} from "../src/index.js";

test("pcOf resolves naturals, sharps, flats, and double accidentals", () => {
  assert.equal(pcOf("C"), 0);
  assert.equal(pcOf("F#"), 6);
  assert.equal(pcOf("Gb"), 6);
  assert.equal(pcOf("Bb"), 10);
  assert.equal(pcOf("Cb"), 11);
  assert.throws(() => pcOf("H"), TypeError);
  assert.throws(() => pcOf(""), TypeError);
});

test("fretSvg renders 6-string, 4-string, barre, high-position, and mirrored left-handed diagrams", () => {
  const cGuitar = fretSvg({
    frets: [null, 3, 2, 0, 1, 0],
    fingers: [null, 3, 2, null, 1, null],
    open: TUNINGS.guitar.open,
    rootPc: pcOf("C"),
    label: "C major on guitar",
  });
  assert.match(cGuitar, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(cGuitar, /aria-label="C major on guitar"/);
  assert.match(cGuitar, /fill="#c2410c"/);

  const lefty = fretSvg({
    frets: [null, 3, 2, 0, 1, 0],
    fingers: [null, 3, 2, null, 1, null],
    open: TUNINGS.guitar.open,
    rootPc: pcOf("C"),
    label: "C major left-handed",
    mirrored: true,
  });
  assert.notEqual(cGuitar, lefty);

  const bmBarre = fretSvg({
    frets: [null, 2, 4, 4, 3, 2],
    fingers: [null, 1, 3, 4, 2, 1],
    barre: 2,
    open: TUNINGS.guitar.open,
    rootPc: pcOf("B"),
    label: "B minor on guitar",
  });
  assert.match(bmBarre, /<rect /);

  const highPos = fretSvg({
    frets: [null, null, 7, 9, 8, 7],
    fingers: [null, null, 1, 3, 2, 1],
    barre: 7,
    open: TUNINGS.guitar.open,
    rootPc: pcOf("A"),
    label: "A minor at 7th fret",
  });
  assert.match(highPos, />7fr<\/text>/);

  const ukeC = fretSvg({
    frets: [0, 0, 0, 3],
    fingers: [null, null, null, 3],
    open: TUNINGS.ukulele.open,
    rootPc: pcOf("C"),
    label: "C major on ukulele",
  });
  assert.match(ukeC, /aria-label="C major on ukulele"/);
});

test("fretSvg rejects malformed, boundary, and physically impossible shapes", () => {
  assert.throws(
    () => fretSvg({ frets: [0, 2, 2, 1, 0], open: TUNINGS.guitar.open, rootPc: 4, label: "Mismatch" }),
    TypeError,
  );
  assert.throws(
    () =>
      fretSvg({
        frets: [1, 3, 3, 0, 1, 1],
        fingers: [1, 3, 4, null, 1, 1],
        barre: 1,
        open: TUNINGS.guitar.open,
        rootPc: 5,
        label: "Barre crosses open G",
      }),
    /barre crosses an open string/,
  );
  assert.throws(
    () =>
      fretSvg({
        frets: [null, 3, 2, 0, 1, 0],
        fingers: [null, 1, 1, null, 2, null],
        open: TUNINGS.guitar.open,
        rootPc: 0,
        label: "Finger 1 on two frets",
      }),
    /cannot fret multiple distinct frets/,
  );
  assert.throws(
    () =>
      fretSvg({
        frets: [0, 0, 0, 3],
        fingers: [null, null, null, 3],
        open: TUNINGS.ukulele.open,
        rootPc: 0,
        label: "Bad scale",
        scale: 0,
      }),
    RangeError,
  );
});

test("pianoSvg spells enharmonic chord tones and expands to 3 octaves on wide voicings", () => {
  const cSharpMinor = pianoSvg({
    keys: [61, 64, 68],
    notes: ["C#", "E", "G#"],
    rootPc: pcOf("C#"),
    label: "C# minor on piano",
  });
  assert.match(cSharpMinor, />G#<\/text>/);
  assert.doesNotMatch(cSharpMinor, />Ab<\/text>/);

  const bAdd9Wide = pianoSvg({
    keys: [59, 63, 66, 73],
    notes: ["B", "D#", "F#", "C#"],
    rootPc: pcOf("B"),
    label: "B add9 on piano",
  });
  assert.match(bAdd9Wide, /width="462"/);

  assert.throws(
    () => pianoSvg({ keys: [48, 86], notes: ["C", "D"], rootPc: 0, label: "Over 3 octaves" }),
    RangeError,
  );
});

test("fretboardSvg and scaleBoardSvg render 12-TET necks and escape XML labels", () => {
  const neck = fretboardSvg({
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [null, 2, 3, 1, null, null],
    open: TUNINGS.guitar.open,
    names: TUNINGS.guitar.names,
    wood: WOODS.guitar,
    rootPc: pcOf("E"),
    label: 'E major & "open" strings',
  });
  assert.match(neck, /aria-label="E major &amp; &quot;open&quot; strings"/);

  const scale = scaleBoardSvg({
    strings: TUNINGS.bass.open.map((midi, idx) => ({
      string: idx + 1,
      positions: [{ fret: 0, note: TUNINGS.bass.names[idx], degree: idx === 0 ? 1 : 5 }],
    })),
    open: TUNINGS.bass.open,
    names: TUNINGS.bass.names,
    wood: WOODS.bass,
    label: "E notes on bass",
  });
  assert.match(scale, /class="board"/);
});
