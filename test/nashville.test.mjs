import assert from "node:assert/strict";
import test from "node:test";
import {
  convertChordsToNashville,
  convertNashvilleToChords,
  parseKey,
  spellDegree,
} from "../src/index.js";

test("parseKey and spellDegree handle sharp and flat keys accurately", () => {
  assert.deepEqual(parseKey("G"), { tonic: "G", minor: false });
  assert.deepEqual(parseKey("F#m"), { tonic: "F#", minor: true });
  assert.equal(spellDegree("Db", "4"), "Gb");
  assert.equal(spellDegree("F#", "7"), "E#");
  assert.equal(spellDegree("C", "b7"), "Bb");
  assert.throws(() => parseKey("Hmaj"), RangeError);
  assert.throws(() => spellDegree("C", "9"), RangeError);
});

test("bidirectional Nashville conversion preserves barlines, sevenths, slash bass, and non-chord words", () => {
  const toNums = convertChordsToNashville("| G D/F# | Em7 Cadd9 | Chorus", { key: "G" });
  assert.equal(toNums.text, "| 1 5/7 | 6m7 4add9 | Chorus");
  assert.equal(toNums.converted, 4);
  assert.deepEqual(toNums.skipped, ["Chorus"]);

  const backToEb = convertNashvilleToChords("| 1 5(7) | 6m 4 |", { key: "Eb" });
  assert.equal(backToEb.text, "| Eb Bb7 | Cm Ab |");

  const minorTonic = convertChordsToNashville("Am F C G", { key: "Am", minorFrom: "tonic" });
  assert.equal(minorTonic.text, "1m b6 b3 b7");

  const minorRelative = convertChordsToNashville("Am F C G", { key: "Am", minorFrom: "relative" });
  assert.equal(minorRelative.text, "6m 4 1 5");
});

test("Nashville converters reject invalid inputs loudly", () => {
  assert.throws(() => convertChordsToNashville("C G Am F", { key: "invalid" }), RangeError);
  assert.throws(() => convertChordsToNashville("C G", { key: "C", minorFrom: "unknown" }), RangeError);
  assert.throws(() => convertNashvilleToChords(null, { key: "C" }), TypeError);
});
