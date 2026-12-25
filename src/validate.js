export function escapeXml(value) {
  if (typeof value !== "string") {
    throw new TypeError("expected a string label");
  }
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function validatePositiveScale(scale, name = "scale") {
  if (typeof scale !== "number" || !Number.isFinite(scale) || scale <= 0 || scale > 10) {
    throw new RangeError(`${name} must be a finite number in (0, 10]`);
  }
}

export function validatePitchClass(pc, name = "rootPc") {
  if (!Number.isInteger(pc) || pc < 0 || pc > 11) {
    throw new RangeError(`${name} must be an integer pitch class 0..11`);
  }
}

export function validateLabel(label) {
  if (typeof label !== "string" || label.trim().length === 0) {
    throw new TypeError("label must be a non-empty string for accessible SVG output");
  }
}

export function validateFretboardShape({ frets, fingers = [], barre = null, open, rootPc, label, scale = 1 }) {
  validateLabel(label);
  validatePitchClass(rootPc);
  validatePositiveScale(scale);
  if (!Array.isArray(frets) || frets.length < 2 || frets.length > 12) {
    throw new TypeError("frets must be an array of 2..12 string positions");
  }
  if (!Array.isArray(open) || open.length !== frets.length) {
    throw new TypeError("open must provide one MIDI integer per string");
  }
  if (open.some((midi) => !Number.isInteger(midi) || midi < 0 || midi > 127)) {
    throw new RangeError("open string pitches must be MIDI integers 0..127");
  }
  if (!Array.isArray(fingers) || (fingers.length > 0 && fingers.length !== frets.length)) {
    throw new TypeError("fingers must be empty or match frets length");
  }
  if (frets.some((fret) => fret !== null && (!Number.isInteger(fret) || fret < 0 || fret > 24))) {
    throw new RangeError("frets entries must be integers 0..24 or null");
  }
  if (barre !== null && (!Number.isInteger(barre) || barre < 1 || barre > 24)) {
    throw new RangeError("barre must be a positive fret integer 1..24 or null");
  }

  const barreIndices = barre === null ? [] : frets.flatMap((fret, index) => (fret === barre ? [index] : []));
  if (barre !== null) {
    if (barreIndices.length < 2) {
      throw new TypeError("barre must cover at least two strings");
    }
    const left = barreIndices[0];
    const right = barreIndices[barreIndices.length - 1];
    for (const fret of frets.slice(left, right + 1)) {
      if (fret === null) throw new TypeError("barre crosses a muted string");
      if (fret === 0) throw new TypeError("barre crosses an open string");
      if (fret < barre) throw new TypeError("barre crosses a lower-fretted string");
    }
  }

  if (fingers.length === 0) return;
  if (barreIndices.length > 0 && new Set(barreIndices.map((index) => fingers[index])).size !== 1) {
    throw new TypeError("barre strings must share one finger");
  }

  const positions = new Map();
  frets.forEach((fret, index) => {
    const finger = fingers[index];
    if (finger !== null && finger !== 0 && (!Number.isInteger(finger) || finger < 1 || finger > 4)) {
      throw new RangeError("fingers entries must be 1..4, 0, or null");
    }
    if (fret !== null && fret > 0 && (finger === null || finger === 0)) {
      throw new TypeError("fretted string is missing its finger number");
    }
    if ((fret === null || fret === 0) && finger !== null && finger !== 0) {
      throw new TypeError("open or muted string cannot carry a fretting finger");
    }
    if (finger !== null && finger !== 0) {
      if (!positions.has(finger)) positions.set(finger, []);
      positions.get(finger).push({ index, fret });
    }
  });

  for (const [finger, placements] of positions) {
    if (new Set(placements.map(({ fret }) => fret)).size > 1) {
      throw new TypeError(`finger ${finger} cannot fret multiple distinct frets`);
    }
    const validBarre =
      barre !== null && placements.every(({ index, fret }) => barreIndices.includes(index) && fret === barre);
    if (placements.length > 1 && !validBarre) {
      throw new TypeError(`finger ${finger} repeats outside the declared barre`);
    }
  }
}

export function validatePianoInput({ keys, notes, rootPc, label, scale = 1 }) {
  validateLabel(label);
  validatePitchClass(rootPc);
  validatePositiveScale(scale);
  if (!Array.isArray(keys) || keys.length === 0) {
    throw new TypeError("keys must be a non-empty array of MIDI integers");
  }
  if (keys.some((k) => !Number.isInteger(k) || k < 0 || k > 127)) {
    throw new RangeError("keys entries must be MIDI integers 0..127");
  }
  if (Math.max(...keys) - Math.min(...keys) >= 36) {
    throw new RangeError("piano voicing span must fit within three octaves (< 36 semitones)");
  }
  if (!Array.isArray(notes) || notes.length === 0 || notes.some((n) => typeof n !== "string" || !/^[A-G][#b]{0,2}$/.test(n))) {
    throw new TypeError("notes must be a non-empty array of note names (e.g. C, F#, Bb)");
  }
}

export function validateScaleBoardInput({ strings, open, label, lo = 0, hi = 15 }) {
  validateLabel(label);
  if (!Array.isArray(strings) || strings.length < 2 || strings.length > 12) {
    throw new TypeError("strings must be an array of 2..12 string position lists");
  }
  if (!Array.isArray(open) || open.length !== strings.length) {
    throw new TypeError("open must match strings length");
  }
  if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < 0 || hi <= lo || hi > 24) {
    throw new RangeError("lo and hi must be integers satisfying 0 <= lo < hi <= 24");
  }
  for (const s of strings) {
    if (!s || !Array.isArray(s.positions)) {
      throw new TypeError("each string entry must contain a positions array");
    }
  }
}
