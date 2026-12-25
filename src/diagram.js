import {
  escapeXml,
  validateFretboardShape,
  validatePianoInput,
  validateScaleBoardInput,
} from "./validate.js";

export const TUNINGS = Object.freeze({
  guitar: Object.freeze({ open: Object.freeze([40, 45, 50, 55, 59, 64]), names: Object.freeze(["E", "A", "D", "G", "B", "E"]) }),
  ukulele: Object.freeze({ open: Object.freeze([67, 60, 64, 69]), names: Object.freeze(["G", "C", "E", "A"]) }),
  mandolin: Object.freeze({ open: Object.freeze([55, 62, 69, 76]), names: Object.freeze(["G", "D", "A", "E"]) }),
  banjo: Object.freeze({ open: Object.freeze([67, 50, 55, 59, 62]), names: Object.freeze(["g", "D", "G", "B", "D"]) }),
  bass: Object.freeze({ open: Object.freeze([28, 33, 38, 43]), names: Object.freeze(["E", "A", "D", "G"]) }),
});

export const WOODS = Object.freeze({
  guitar: Object.freeze({ board: "#3a2418", grain: "#2c1a10" }),
  ukulele: Object.freeze({ board: "#5b3a20", grain: "#4a2e18" }),
  mandolin: Object.freeze({ board: "#2a1c14", grain: "#1e140e" }),
  banjo: Object.freeze({ board: "#3d2c1f", grain: "#2f2117" }),
  bass: Object.freeze({ board: "#241914", grain: "#1a120d" }),
});

export const DEFAULT_THEME = Object.freeze({
  ink: "#1c1814",
  muted: "#6e655b",
  root: "#c2410c",
  accent: "#1f5f5b",
  keyWhite: "#ffffff",
  dotText: "#ffffff",
});

const NOTE_BASE = Object.freeze({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 });

export function pcOf(name) {
  if (typeof name !== "string" || !/^[A-G][#b]{0,2}$/.test(name)) {
    throw new TypeError(`invalid note name: ${String(name)}`);
  }
  const base = NOTE_BASE[name[0]];
  const accidentals = name.slice(1);
  const shift = accidentals.split("#").length - accidentals.split("b").length;
  return (base + shift + 24) % 12;
}

export function fretSvg({
  frets,
  fingers = [],
  barre = null,
  open,
  rootPc,
  label,
  scale = 1,
  textScale = scale < 0.7 ? scale : Math.max(1, scale),
  mirrored = false,
  theme = DEFAULT_THEME,
}) {
  validateFretboardShape({ frets, fingers, barre, open, rootPc, label, scale });
  const colors = { ...DEFAULT_THEME, ...theme };
  const n = frets.length;
  const gap = 22 * scale;
  const row = 26 * scale;
  const rows = 5;
  const padX = 22 * scale;
  const top = 26 * scale;
  const fretted = frets.filter((f) => f && f > 0);
  const max = fretted.length ? Math.max(...fretted) : 0;
  const min = fretted.length ? Math.min(...fretted) : 0;
  const start = max <= rows ? 1 : min;
  const padLeft = start > 1 ? 42 * scale : padX;
  const width = padLeft + padX + gap * (n - 1);
  const height = top + row * rows + 14 * scale;
  const x = (i) => padLeft + (mirrored ? n - 1 - i : i) * gap;
  const y = (f) => top + (f - start + 0.5) * row;
  const parts = [];

  for (let r = 0; r <= rows; r++) {
    const yy = top + r * row;
    const nut = r === 0 && start === 1;
    parts.push(
      `<line x1="${x(0)}" y1="${yy}" x2="${x(n - 1)}" y2="${yy}" stroke="${colors.ink}" stroke-width="${nut ? 4 * scale : 1}" stroke-linecap="square"/>`,
    );
  }
  for (let i = 0; i < n; i++) {
    parts.push(`<line x1="${x(i)}" y1="${top}" x2="${x(i)}" y2="${top + row * rows}" stroke="${colors.ink}" stroke-width="1"/>`);
  }
  if (start > 1) {
    const labelX = mirrored ? x(n - 1) - 12 * scale : x(0) - 12 * scale;
    parts.push(
      `<text x="${labelX}" y="${y(start) + 4 * scale}" text-anchor="end" font-size="${11 * textScale}" fill="${colors.muted}">${start}fr</text>`,
    );
  }
  if (barre) {
    const on = frets.map((f, i) => (f === barre ? i : -1)).filter((i) => i >= 0);
    const a = on[0];
    const b = on[on.length - 1];
    const barreX = (mirrored ? x(b) : x(a)) - 8 * scale;
    const barreW = (mirrored ? x(a) - x(b) : x(b) - x(a)) + 16 * scale;
    parts.push(
      `<rect x="${barreX}" y="${y(barre) - 8 * scale}" width="${barreW}" height="${16 * scale}" rx="${8 * scale}" fill="${colors.ink}"/>`,
    );
  }
  frets.forEach((f, i) => {
    if (f === null) {
      const c = 5 * scale;
      parts.push(
        `<path d="M${x(i) - c} ${top - 16 * scale}l${2 * c} ${2 * c}M${x(i) + c} ${top - 16 * scale}l${-2 * c} ${2 * c}" stroke="${colors.muted}" stroke-width="1.5"/>`,
      );
      return;
    }
    const isRoot = (open[i] + f) % 12 === rootPc;
    if (f === 0) {
      parts.push(
        `<circle cx="${x(i)}" cy="${top - 11 * scale}" r="${5 * scale}" fill="none" stroke="${isRoot ? colors.root : colors.ink}" stroke-width="1.5"/>`,
      );
      return;
    }
    parts.push(`<circle cx="${x(i)}" cy="${y(f)}" r="${9 * scale}" fill="${isRoot ? colors.root : colors.ink}"/>`);
    const finger = fingers[i];
    if (finger) {
      const fingerSize = 11 * textScale;
      parts.push(
        `<text x="${x(i)}" y="${y(f) + fingerSize * 0.34}" text-anchor="middle" font-size="${fingerSize}" font-weight="600" fill="${colors.dotText}">${finger}</text>`,
      );
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(label)}" class="diagram">${parts.join("")}</svg>`;
}

export function pianoSvg({
  keys,
  notes,
  rootPc,
  label,
  scale = 1,
  textScale = scale < 0.7 ? scale : Math.max(1, scale),
  theme = DEFAULT_THEME,
}) {
  validatePianoInput({ keys, notes, rootPc, label, scale });
  const colors = { ...DEFAULT_THEME, ...theme };
  const labelled = scale >= 0.7;
  const spell = (pc) => {
    const name = notes.find((note) => pcOf(note) === pc);
    if (!name) throw new RangeError(`pianoSvg ${label}: missing note spelling for pitch class ${pc}`);
    return escapeXml(name);
  };
  const low = Math.floor(Math.min(...keys) / 12) * 12;
  const span = Math.max(...keys) < low + 24 ? 24 : 36;
  const whiteW = 22 * scale;
  const whiteH = 96 * scale;
  const blackW = labelled ? Math.max(14 * scale, 0.82 * whiteW) : 14 * scale;
  const blackH = 60 * scale;
  const whitePcs = [0, 2, 4, 5, 7, 9, 11];
  const whites = [];
  const blacks = [];
  let wi = 0;

  for (let m = low; m < low + span; m++) {
    const pc = m % 12;
    const on = keys.includes(m);
    const fill = on ? (pc === rootPc ? colors.root : colors.accent) : null;
    if (whitePcs.includes(pc)) {
      whites.push(
        `<rect x="${wi * whiteW}" y="0" width="${whiteW}" height="${whiteH}" fill="${fill || colors.keyWhite}" stroke="${colors.ink}" stroke-width="1"/>`,
      );
      if (on && labelled) {
        whites.push(
          `<text x="${wi * whiteW + whiteW / 2}" y="${whiteH - 8 * scale}" text-anchor="middle" font-size="${10 * textScale}" font-weight="600" fill="${colors.dotText}">${spell(pc)}</text>`,
        );
      }
      wi++;
    } else {
      const bx = wi * whiteW - blackW / 2;
      blacks.push(
        `<rect x="${bx}" y="0" width="${blackW}" height="${blackH}" fill="${fill || colors.ink}" stroke="${colors.ink}" stroke-width="1"/>`,
      );
      if (on && labelled) {
        blacks.push(
          `<text data-key-kind="black" x="${bx + blackW / 2}" y="${blackH - 6 * scale}" text-anchor="middle" font-size="${9 * textScale}" textLength="${blackW - 2}" lengthAdjust="spacingAndGlyphs" font-weight="600" fill="${colors.dotText}">${spell(pc)}</text>`,
        );
      }
    }
  }
  const width = wi * whiteW;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${whiteH}" width="${width}" height="${whiteH}" role="img" aria-label="${escapeXml(label)}" class="diagram">${whites.join("")}${blacks.join("")}</svg>`;
}

function buildNeckBoard({ n, open, names, wood, lo, hi, compact }) {
  const W = compact ? 560 : 1000;
  const left = 54;
  const right = 18;
  const gap = compact ? (n > 4 ? 40 : 48) : n > 4 ? 30 : 36;
  const top = 26;
  const H = top * 2 + gap * (n - 1);
  const pos = (k) => 1 - 2 ** (-k / 12);
  const fx = (k) => left + ((W - left - right) * (pos(k) - pos(lo))) / (pos(hi) - pos(lo));
  const mid = (k) => (fx(k - 1) + fx(k)) / 2;
  const sy = (i) => top + (n - 1 - i) * gap;
  const p = [];

  p.push(`<rect x="${left}" y="${top - 16}" width="${W - left - right}" height="${H - 2 * top + 32}" rx="3" fill="${wood.board}"/>`);
  for (let g = 0; g < 9; g++) {
    const y = top - 12 + (g * (H - 2 * top + 24)) / 8;
    p.push(
      `<path d="M${left} ${y} C ${W * 0.35} ${y + 3}, ${W * 0.6} ${y - 3}, ${W - right} ${y + 1}" stroke="${wood.grain}" stroke-width="1.2" fill="none" opacity="0.7"/>`,
    );
  }
  const centre = (sy(0) + sy(n - 1)) / 2;
  [3, 5, 7, 9, 15]
    .filter((k) => k > lo && k <= hi)
    .forEach((k) => p.push(`<circle cx="${mid(k)}" cy="${centre}" r="6" fill="#e8e1d3" opacity="0.85"/>`));
  if (hi >= 12 && lo < 12) {
    p.push(
      `<circle cx="${mid(12)}" cy="${centre - gap}" r="6" fill="#e8e1d3" opacity="0.85"/><circle cx="${mid(12)}" cy="${centre + gap}" r="6" fill="#e8e1d3" opacity="0.85"/>`,
    );
  }
  if (lo === 0) {
    p.push(`<rect x="${left - 7}" y="${top - 16}" width="8" height="${H - 2 * top + 32}" fill="#efe6d2"/>`);
  } else {
    p.push(`<line x1="${fx(lo)}" y1="${top - 16}" x2="${fx(lo)}" y2="${H - top + 16}" stroke="#b9b2a6" stroke-width="3"/>`);
  }
  for (let k = lo + 1; k <= hi; k++) {
    p.push(`<line x1="${fx(k)}" y1="${top - 16}" x2="${fx(k)}" y2="${H - top + 16}" stroke="#b9b2a6" stroke-width="3"/>`);
    if ([3, 5, 7, 9, 12, 15].includes(k) || (compact && k === lo + 1)) {
      p.push(`<text x="${mid(k)}" y="${H - 2}" text-anchor="middle" font-size="12" fill="#8f8a82">${k}</text>`);
    }
  }
  for (let i = 0; i < n; i++) {
    const w = n === 4 && open[0] < 50 ? 4 - i * 0.6 : 3.2 - i * (2.2 / Math.max(1, n - 1));
    p.push(
      `<line data-string="${i}" class="string" x1="${left - 7}" y1="${sy(i)}" x2="${W - right}" y2="${sy(i)}" stroke="#d9d1c3" stroke-width="${Math.max(1, w)}"/>`,
    );
    if (names[i]) {
      p.push(`<text x="${left - 22}" y="${sy(i) + 4}" text-anchor="middle" font-size="12" fill="#8f8a82">${escapeXml(names[i])}</text>`);
    }
  }
  return { p, W, H, left, sy, mid };
}

export function fretboardSvg({
  frets,
  fingers = [],
  barre = null,
  open,
  rootPc,
  label,
  names = [],
  wood = WOODS.guitar,
  compact = false,
}) {
  validateFretboardShape({ frets, fingers, barre, open, rootPc, label, scale: 1 });
  const n = frets.length;
  const fretted = frets.filter((f) => f && f > 0);
  const max = fretted.length ? Math.max(...fretted) : 0;
  const min = fretted.length ? Math.min(...fretted) : 0;
  const lo = compact ? (max <= 5 ? 0 : Math.max(0, min - 1)) : 0;
  const hi = compact ? lo + 6 : Math.max(12, Math.min(15, max + 2));
  const { p, W, H, left, sy, mid } = buildNeckBoard({ n, open, names, wood, lo, hi, compact });

  if (barre) {
    const on = frets.map((f, i) => (f === barre ? i : -1)).filter((i) => i >= 0);
    const y1 = sy(on[on.length - 1]);
    const y2 = sy(on[0]);
    p.push(`<rect x="${mid(barre) - 11}" y="${y1 - 11}" width="22" height="${y2 - y1 + 22}" rx="11" fill="#f4efe6" opacity="0.92"/>`);
  }
  frets.forEach((f, i) => {
    const y = sy(i);
    if (f === null) {
      p.push(`<path d="M${left - 40} ${y - 5}l10 10M${left - 30} ${y - 5}l-10 10" stroke="#8f8a82" stroke-width="2"/>`);
      return;
    }
    const isRoot = (open[i] + f) % 12 === rootPc;
    if (f === 0) {
      p.push(`<circle cx="${left - 35}" cy="${y}" r="8" fill="none" stroke="${isRoot ? "#ff6b2c" : "#efe6d2"}" stroke-width="3"/>`);
      return;
    }
    p.push(`<circle class="note" cx="${mid(f)}" cy="${y}" r="13" fill="${isRoot ? "#ff6b2c" : "#f4efe6"}"/>`);
    if (fingers[i]) {
      p.push(`<text x="${mid(f)}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#1a120c">${fingers[i]}</text>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(label)}" class="board">${p.join("")}</svg>`;
}

export function scaleBoardSvg({
  strings,
  open,
  names = [],
  wood = WOODS.guitar,
  label,
  box = null,
  show = "note",
  formula = [],
  lo = 0,
  hi = 15,
}) {
  validateScaleBoardInput({ strings, open, label, lo, hi });
  const n = strings.length;
  const compact = hi - lo <= 7;
  const { p, W, H, left, sy, mid } = buildNeckBoard({ n, open, names, wood, lo, hi, compact });
  strings.forEach((s, i) => {
    s.positions.forEach(({ fret, note, degree }) => {
      if (fret < lo || fret > hi || (lo > 0 && fret === lo)) return;
      const inBox = !box || (box[i] || []).includes(fret);
      const root = degree === 1;
      const x = fret === 0 ? left - 3 : mid(fret);
      const fill = root ? "#ff6b2c" : "#f4efe6";
      const rawText = show === "degree" ? formula[degree - 1] || String(degree) : String(note);
      const text = escapeXml(rawText);
      p.push(
        `<g opacity="${inBox ? 1 : 0.28}"><circle cx="${x}" cy="${sy(i)}" r="12" fill="${fill}"/><text x="${x}" y="${sy(i) + 4}" text-anchor="middle" font-size="${rawText.length > 1 ? 10 : 12}" font-weight="700" fill="#1a120c">${text}</text></g>`,
      );
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(label)}" class="board">${p.join("")}</svg>`;
}
