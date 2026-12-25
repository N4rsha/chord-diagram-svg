#!/usr/bin/env node
import { TUNINGS } from "../src/diagram.js";
import { convertChordsToNashville, convertNashvilleToChords } from "../src/nashville.js";
import { renderChord } from "../src/presets.js";
import { bestCapo, extractChords, transposeText } from "../src/transpose.js";
import { validateFretboardShape } from "../src/validate.js";

const HELP = `Usage:
  chord-diagram-svg render <instrument> <chord> [--lefty] [--scale <n>]
  chord-diagram-svg nashville <chart> --key <key> [--to-chords] [--minor-from tonic|relative]
  chord-diagram-svg transpose <text> --semitones <int> [--capo]
  chord-diagram-svg lint <json>
`;

function flagValue(args, name, fallback = null) {
  const idx = args.indexOf(name);
  if (idx === -1) return fallback;
  if (idx + 1 >= args.length) throw new RangeError(`missing value after ${name}`);
  return args[idx + 1];
}

function runRender(args) {
  const [instrument, chord] = args;
  if (!instrument || !chord) throw new TypeError("render requires <instrument> and <chord>");
  const mirrored = args.includes("--lefty");
  const scaleRaw = flagValue(args, "--scale", "1");
  const scale = Number(scaleRaw);
  process.stdout.write(`${renderChord(instrument, chord, { mirrored, scale })}\n`);
}

function runNashville(args) {
  const [chart] = args;
  const key = flagValue(args, "--key");
  if (!chart || !key) throw new TypeError("nashville requires <chart> and --key <key>");
  const minorFrom = flagValue(args, "--minor-from", "tonic");
  const fn = args.includes("--to-chords") ? convertNashvilleToChords : convertChordsToNashville;
  process.stdout.write(`${fn(chart, { key, minorFrom }).text}\n`);
}

function runTranspose(args) {
  const [text] = args;
  const semiRaw = flagValue(args, "--semitones");
  if (typeof text !== "string" || semiRaw === null) {
    throw new TypeError("transpose requires <text> and --semitones <int>");
  }
  const shifted = transposeText(text, Number(semiRaw));
  process.stdout.write(`${shifted}\n`);
  if (args.includes("--capo")) {
    const chords = extractChords(shifted);
    if (chords.length > 0) {
      const rec = bestCapo(chords);
      process.stdout.write(`Capo ${rec.capo}: ${rec.shapes.join(" ")} (${rec.barres} barres)\n`);
    }
  }
}

function runLint(args) {
  const [raw] = args;
  if (!raw) throw new TypeError("lint requires a JSON object payload");
  const payload = JSON.parse(raw);
  const open = payload.open || TUNINGS[payload.instrument || "guitar"]?.open;
  validateFretboardShape({
    frets: payload.frets,
    fingers: payload.fingers ?? [],
    barre: payload.barre ?? null,
    open,
    rootPc: payload.rootPc ?? 0,
    label: payload.label ?? "linted shape",
    scale: payload.scale ?? 1,
  });
  process.stdout.write("valid\n");
}

function main(argv) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === "--help" || cmd === "-h") {
    process.stdout.write(HELP);
    return;
  }
  if (cmd === "render") return runRender(rest);
  if (cmd === "nashville") return runNashville(rest);
  if (cmd === "transpose") return runTranspose(rest);
  if (cmd === "lint") return runLint(rest);
  throw new RangeError(`unknown subcommand: ${cmd}`);
}

try {
  main(process.argv.slice(2));
} catch (err) {
  process.stderr.write(`error: ${err.message}\n`);
  process.exit(1);
}
