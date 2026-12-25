import type {
  CapoRecommendation,
  ChordProHtmlOptions,
  DiagramTheme,
  FretPreset,
  FretSvgInput,
  Instrument,
  NashvilleOptions,
  PianoSvgInput,
  ScaleBoardSvgInput,
} from "../src/index.d.ts";
import { renderChord } from "../src/index.d.ts";

export type SurfaceCheck = [
  Instrument,
  DiagramTheme,
  FretSvgInput,
  PianoSvgInput,
  ScaleBoardSvgInput,
  NashvilleOptions,
  FretPreset,
  CapoRecommendation,
  ChordProHtmlOptions,
  typeof renderChord,
];
