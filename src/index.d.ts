export type Instrument = "guitar" | "ukulele" | "piano" | "mandolin" | "banjo" | "bass";
export type PresetInstrument = Instrument;
export type FrettedInstrument = Exclude<Instrument, "piano">;

export interface DiagramTheme {
  ink?: string;
  muted?: string;
  root?: string;
  accent?: string;
  keyWhite?: string;
  dotText?: string;
}

export interface WoodPalette {
  readonly board: string;
  readonly grain: string;
}

export interface TuningSpec {
  readonly open: readonly number[];
  readonly names: readonly string[];
}

export interface FretSvgInput {
  frets: readonly (number | null)[];
  fingers?: readonly (number | null)[];
  barre?: number | null;
  open: readonly number[];
  rootPc: number;
  label: string;
  scale?: number;
  textScale?: number;
  mirrored?: boolean;
  theme?: DiagramTheme;
}

export interface PianoSvgInput {
  keys: readonly number[];
  notes: readonly string[];
  rootPc: number;
  label: string;
  scale?: number;
  textScale?: number;
  theme?: DiagramTheme;
}

export interface FretboardSvgInput {
  frets: readonly (number | null)[];
  fingers?: readonly (number | null)[];
  barre?: number | null;
  open: readonly number[];
  rootPc: number;
  label: string;
  names?: readonly string[];
  wood?: WoodPalette;
  compact?: boolean;
}

export interface ScalePosition {
  fret: number;
  note: string;
  degree: number;
}

export interface ScaleStringEntry {
  string?: number;
  positions: readonly ScalePosition[];
}

export interface ScaleBoardSvgInput {
  strings: readonly ScaleStringEntry[];
  open: readonly number[];
  names?: readonly string[];
  wood?: WoodPalette;
  label: string;
  box?: readonly (readonly number[])[] | null;
  show?: "note" | "degree";
  formula?: readonly string[];
  lo?: number;
  hi?: number;
}

export interface NashvilleOptions {
  key: string;
  minorFrom?: "tonic" | "relative";
}

export interface NashvilleResult {
  text: string;
  skipped: string[];
  converted: number;
}

export interface FretPreset {
  readonly frets: readonly (number | null)[];
  readonly fingers: readonly (number | null)[];
  readonly barre: number | null;
  readonly rootPc: number;
  readonly label: string;
  readonly uri: string;
}

export interface PianoPreset {
  readonly keys: readonly number[];
  readonly notes: readonly string[];
  readonly rootPc: number;
  readonly label: string;
  readonly uri: string;
}

export interface RenderChordOptions {
  scale?: number;
  textScale?: number;
  mirrored?: boolean;
  theme?: DiagramTheme;
}

export interface CapoRecommendation {
  capo: number;
  shapes: string[];
  barres: number;
}

export interface ChordProHtmlOptions {
  instrument?: PresetInstrument;
  transpose?: number;
  linkVoicings?: boolean;
  mirrored?: boolean;
}

export declare const TUNINGS: Readonly<Record<FrettedInstrument, TuningSpec>>;
export declare const WOODS: Readonly<Record<FrettedInstrument, WoodPalette>>;
export declare const DEFAULT_THEME: Required<Readonly<DiagramTheme>>;
export declare const CHORD_ROOTS: readonly string[];
export declare const CHORD_QUALITIES: readonly string[];
export declare const INSTRUMENTS: readonly Instrument[];
export declare const VOICINGS: {
  readonly guitar: Readonly<Record<string, FretPreset>>;
  readonly ukulele: Readonly<Record<string, FretPreset>>;
  readonly piano: Readonly<Record<string, PianoPreset>>;
  readonly mandolin: Readonly<Record<string, FretPreset>>;
  readonly banjo: Readonly<Record<string, FretPreset>>;
  readonly bass: Readonly<Record<string, FretPreset>>;
};

export declare function pcOf(name: string): number;
export declare function fretSvg(input: FretSvgInput): string;
export declare function pianoSvg(input: PianoSvgInput): string;
export declare function fretboardSvg(input: FretboardSvgInput): string;
export declare function scaleBoardSvg(input: ScaleBoardSvgInput): string;

export declare function parseKey(text: string): { tonic: string; minor: boolean };
export declare function spellDegree(tonic: string, label: string): string;
export declare function convertChordsToNashville(text: string, options: NashvilleOptions): NashvilleResult;
export declare function convertNashvilleToChords(text: string, options: NashvilleOptions): NashvilleResult;

export declare function parseChordSymbol(symbol: string): { root: string; quality: string; bass: string | null };
export declare function hasPresetVoicing(instrument: string, symbol: string): boolean;
export declare function chordSlug(symbol: string): string;
export declare function chordUrl(instrument: Instrument, symbol: string): string;
export declare function renderChord(instrument: PresetInstrument, symbol: string, options?: RenderChordOptions): string;

export declare function isChord(token: string): boolean;
export declare function transposeSymbol(symbol: string, semitones: number): string;
export declare function transposeText(text: string, semitones: number): string;
export declare function extractChords(text: string): string[];
export declare function bestCapo(symbols: readonly string[]): CapoRecommendation;

export declare function renderChordProHtml(text: string, options?: ChordProHtmlOptions): string;
export declare function upgradeChordLinks(root?: { querySelectorAll(selector: string): Iterable<unknown> }): number;

export declare function escapeXml(value: string): string;
export declare function validateFretboardShape(input: FretSvgInput): void;
export declare function validatePianoInput(input: PianoSvgInput): void;
export declare function validateScaleBoardInput(input: ScaleBoardSvgInput): void;
