import { FONT_SIZE_PRESETS, type DepthTextConfig } from '../scripts/depth-text';

/*
 * Shared preset for the Speed PWC hero title — the exact parameters from the
 * reference screenshot. Both the real homepage and /preview/font-effect/ read
 * from here so the local preview cannot drift from production.
 */
export const DEPTH_TITLE_BASELINE = {
  depthColor: '#f97316',
  gradientDepth: true,
  hoverPush: 0.2,
  float: false,
  tilt: 4,
  smoothing: 0.14,
  orbitSpeed: 0.25,
  pointerTracking: true,
  autoOrbit: true,
  intro: true,
  fontSize: 'hero',
  fontWeight: 900,
  layers: 22,
  depth: 2,
  perspective: 850,
  shadow: false,
  outline: false
} as const;

export const DEPTH_TITLE_TEXT = 'Speed PWC';
export const DEPTH_TITLE_FACE_COLOR = '#ffffff';
export const DEPTH_TITLE_LETTER_SPACING = '-0.008em';
export const DEPTH_TITLE_LINE_HEIGHT = 1.02;

export const DEPTH_TITLE_CONFIG: DepthTextConfig = {
  ...DEPTH_TITLE_BASELINE,
  text: DEPTH_TITLE_TEXT,
  faceColor: DEPTH_TITLE_FACE_COLOR,
  fontSize: FONT_SIZE_PRESETS[DEPTH_TITLE_BASELINE.fontSize],
  letterSpacing: DEPTH_TITLE_LETTER_SPACING,
  lineHeight: DEPTH_TITLE_LINE_HEIGHT
};
