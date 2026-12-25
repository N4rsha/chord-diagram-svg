import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TUNINGS, WOODS, fretboardSvg, pcOf, renderChord } from "../src/index.js";

const assetsDir = resolve(dirname(fileURLToPath(import.meta.url)), "../assets");
mkdirSync(assetsDir, { recursive: true });

const specimens = [
  ["guitar-c.svg", renderChord("guitar", "C")],
  ["guitar-bm-barre.svg", renderChord("guitar", "Bm")],
  ["ukulele-g7.svg", renderChord("ukulele", "G7")],
  ["piano-csharp-minor.svg", renderChord("piano", "C#m")],
  [
    "fretboard-e-major.svg",
    fretboardSvg({
      frets: [0, 2, 2, 1, 0, 0],
      fingers: [null, 2, 3, 1, null, null],
      open: TUNINGS.guitar.open,
      names: TUNINGS.guitar.names,
      wood: WOODS.guitar,
      rootPc: pcOf("E"),
      label: "E major across 12-TET guitar neck",
      compact: true,
    }),
  ],
];

for (const [filename, svg] of specimens) {
  writeFileSync(resolve(assetsDir, filename), `${svg}\n`, "utf8");
}
