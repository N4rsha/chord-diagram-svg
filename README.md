# chord-diagram-svg

[![CI](https://github.com/N4rsha/chord-diagram-svg/actions/workflows/ci.yml/badge.svg)](https://github.com/N4rsha/chord-diagram-svg/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Pure JavaScript SVG generator and physical fingering validator for chord boxes, 12-TET fretted necks, enharmonic piano keyboards, ChordPro sheets, and Nashville Number System charts. Zero runtime dependencies. Works in Node `>= 18`, Deno, Bun, Edge workers, and static site builds.

<p align="center">
  <img src="./assets/guitar-c.svg" alt="C major on guitar" height="150">
  <img src="./assets/guitar-bm-barre.svg" alt="B minor barre chord on guitar" height="150">
  <img src="./assets/ukulele-g7.svg" alt="G7 on ukulele" height="150">
  <img src="./assets/piano-csharp-minor.svg" alt="C# minor on piano" height="120">
</p>

<p align="center">
  <img src="./assets/fretboard-e-major.svg" alt="E major on a 12-TET guitar fretboard" width="680">
</p>

## Why This Exists

Most chord libraries assume a 6-string right-handed guitar, draw equal-width frets on horizontal necks, label black piano keys as sharp in flat keys (`G#` inside `Fm`), and render whatever numbers appear in scraped JSON without checking whether a human hand can fret them.

When we ran `validateFretboardShape` across the `3,283` guitar and ukulele voicings in a widely cloned open chord dataset (`chords-db`), `294` shapes (`9.0%`, including `11.8%` on guitar) failed basic physical invariants such as a full barre crossing an open string or a single finger assigned to two distinct non-barre frets.

`chord-diagram-svg` validates every shape at render time and ships `1,020` verified presets (`17` enharmonic roots across `10` chord qualities for all `6` instruments: guitar, ukulele, piano, mandolin, banjo, and bass), standard tunings and wood palettes, logarithmic `1 - 2^(-k/12)` luthiery fret spacing, ChordPro transposition with optimal guitar capo selection, and bidirectional Nashville Number System conversion.

## Installation

```bash
npm install chord-diagram-svg
```

TypeScript declarations (`src/index.d.ts`) are bundled with the package.

## Quick Start

### One-line preset diagrams

```js
import { renderChord } from "chord-diagram-svg";

const guitarBm = renderChord("guitar", "Bm");
const leftyUke = renderChord("ukulele", "G7", { mirrored: true });
const pianoFm = renderChord("piano", "Fm"); // spells F, Ab, C
```

### Custom tunings, luthiery fretboards, and piano voicings

```js
import { TUNINGS, WOODS, fretSvg, fretboardSvg, pcOf, pianoSvg } from "chord-diagram-svg";

const dropDPower = fretSvg({
  frets: [0, 0, 0, 2, 3, 2],
  fingers: [null, null, null, 1, 3, 2],
  open: [38, 45, 50, 55, 59, 64],
  rootPc: pcOf("D"),
  label: "D major in Drop D",
});

const mandolinNeck = fretboardSvg({
  frets: [0, 0, 2, 3],
  fingers: [null, null, 1, 2],
  open: TUNINGS.mandolin.open,
  names: TUNINGS.mandolin.names,
  wood: WOODS.mandolin,
  rootPc: pcOf("G"),
  label: "G major on mandolin",
  compact: true,
});

const cSharpMinorPiano = pianoSvg({
  keys: [61, 64, 68],
  notes: ["C#", "E", "G#"],
  rootPc: pcOf("C#"),
  label: "C# minor on piano",
});
```

### ChordPro transposition, optimal capo solver, and Nashville charts

```js
import {
  bestCapo,
  convertChordsToNashville,
  convertNashvilleToChords,
  transposeText,
} from "chord-diagram-svg";

const transposed = transposeText("[Chorus]\n[Bb]Amazing [Eb]grace [F]how [Gm]sweet", 2);
// "[Chorus]\n[C]Amazing [F]grace [G]how [Am]sweet"

const capo = bestCapo(["Bb", "Eb", "F", "Gm"]);
// { capo: 3, shapes: ["G", "C", "D", "Em"], barres: 0 }

const nns = convertChordsToNashville("| G D/F# | Em7 Cadd9 |", { key: "G" });
// nns.text === "| 1 5/7 | 6m7 4add9 |"

const inEb = convertNashvilleToChords("| 1 5(7) | 6m 4 |", { key: "Eb" });
// inEb.text === "| Eb Bb7 | Cm Ab |"
```

## Progressive HTML Enhancement and SSR Sheets

`renderChordProHtml` compiles a ChordPro lyric sheet at build time into an inline SVG chord header strip and aligned lyric markup with zero client JavaScript.

For static blogs, CMS posts, or newsletters, `upgradeChordLinks` turns standard HTML links into inline Light-DOM chord diagrams in the browser while preserving clean crawlable links when scripts are disabled:

```html
<a href="https://chordroot.com/guitar/chords/f-sharp-minor/" data-chord="guitar:F#m">F#m</a>

<script type="module">
  import { upgradeChordLinks } from "https://cdn.jsdelivr.net/npm/chord-diagram-svg/+esm";
  upgradeChordLinks(document);
</script>
```

### Astro SSR component

For Astro sites, the optional `chord-diagram-svg/astro` export renders the same chord card on the server with zero client JavaScript and links the caption to the canonical chord page by default:

```astro
---
import ChordDiagram from "chord-diagram-svg/astro";
---

<ChordDiagram instrument="mandolin" chord="G" />
<ChordDiagram instrument="bass" chord="Am" scale={0.85} mirrored />
<ChordDiagram instrument="banjo" chord="C" linkVoicing={false} class="inline-card" />
```

## Command-Line Interface

```bash
# Render an SVG chord diagram to stdout
npx chord-diagram-svg render guitar F#m --lefty > fsharp-minor.svg

# Convert a chord progression to Nashville numbers
npx chord-diagram-svg nashville "| G D/F# | Em7 C |" --key G

# Transpose a ChordPro line and compute the lowest-barre guitar capo
npx chord-diagram-svg transpose "[Bb]Grace [Eb]and [F]peace [Gm]now" --semitones 0 --capo

# Validate a scraped chord shape against physical hand-geometry rules (exits 1 on invalid shapes)
npx chord-diagram-svg lint '{"frets":[1,3,3,0,1,1],"fingers":[1,3,4,null,1,1],"barre":1}'
```

## Physical Fingering Validation Rules

`validateFretboardShape` and `validatePianoInput` throw `TypeError` or `RangeError` whenever an input violates instrument or hand geometry:

1. Fretted boards accept `2..12` strings with fret positions in `0..24` (or `null` for muted strings) and one MIDI pitch integer (`0..127`) per open string.
2. A declared barre at fret `b` must span at least two strings, share a single finger number across barre strings, and never cross an open (`0`), muted (`null`), or lower-fretted (`< b`) string between its outermost strings.
3. Every fretted non-open string requires a finger in `1..4` whenever `fingers` is supplied; open and muted strings cannot carry a fretting finger.
4. Outside the declared barre, a single finger cannot press multiple strings or span two different fret numbers simultaneously.
5. Piano voicings must fit within three octaves (`< 36` semitones) and supply explicit enharmonic note spellings for every active pitch class so `Fm` renders `Ab` rather than `G#`.

## API Summary

| Export | Purpose |
|---|---|
| `renderChord(instrument, symbol, options?)` | Render one of `1,020` built-in presets for `guitar`, `ukulele`, `piano`, `mandolin`, `banjo`, or `bass` |
| `fretSvg(input)` | Vertical chord box for `2..12` strings with barre, fret offset, and `mirrored` left-handed mode |
| `pianoSvg(input)` | `24`-key or `36`-key keyboard diagram with enharmonic note labels |
| `fretboardSvg(input)` | `12-TET` horizontal luthiery neck (`1 - 2^(-k/12)`) with inlay markers and string gauge taper |
| `scaleBoardSvg(input)` | Multi-octave scale and CAGED box overlay by note name or scale degree |
| `transposeSymbol(symbol, semitones)` | Key-aware chord symbol and slash-bass transposer |
| `transposeText(text, semitones)` | Transpose ChordPro `[Am7]` brackets and chord-only lines while leaving section tags intact |
| `bestCapo(symbols)` | Evaluate guitar capos `0..7` to minimize barre chords |
| `convertChordsToNashville(text, opts)` | Convert chord charts to Nashville numbers (`tonic` or `relative` minor) |
| `convertNashvilleToChords(text, opts)` | Convert Nashville charts back into spelled chord symbols in any of 24 keys |
| `renderChordProHtml(text, opts?)` | Build-time SSR HTML renderer for ChordPro sheets with inline SVG header cards |
| `upgradeChordLinks(root)` | Browser progressive-enhancement helper for `<a data-chord="...">` elements |
| `validateFretboardShape(input)` | Standalone physical hand-geometry validator |
| `chordUrl(instrument, symbol)` | Canonical reference URL builder for `guitar`, `ukulele`, `piano`, `mandolin`, `banjo`, and `bass` |

## Reference Atlas

Extracted from the rendering and validation core behind [ChordRoot](https://chordroot.com/), where interactive diagrams and alternate positions are available for [guitar chords](https://chordroot.com/guitar/chords/), [ukulele chords](https://chordroot.com/ukulele/chords/), [piano chords](https://chordroot.com/piano/chords/), the [chord progression generator](https://chordroot.com/tools/chord-progression-generator/), and the [Nashville Number System converter](https://chordroot.com/tools/nashville-number-system/).

## License

MIT
