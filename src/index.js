/* @ts-self-types="./index.d.ts" */

export {
  DEFAULT_THEME,
  TUNINGS,
  WOODS,
  fretSvg,
  fretboardSvg,
  pcOf,
  pianoSvg,
  scaleBoardSvg,
} from "./diagram.js";

export {
  convertChordsToNashville,
  convertNashvilleToChords,
  parseKey,
  spellDegree,
} from "./nashville.js";

export {
  CHORD_QUALITIES,
  CHORD_ROOTS,
  INSTRUMENTS,
  VOICINGS,
  chordSlug,
  chordUrl,
  hasPresetVoicing,
  parseChordSymbol,
  renderChord,
} from "./presets.js";

export {
  bestCapo,
  extractChords,
  isChord,
  transposeSymbol,
  transposeText,
} from "./transpose.js";

export {
  renderChordProHtml,
  upgradeChordLinks,
} from "./embed.js";

export {
  escapeXml,
  validateFretboardShape,
  validatePianoInput,
  validateScaleBoardInput,
} from "./validate.js";
