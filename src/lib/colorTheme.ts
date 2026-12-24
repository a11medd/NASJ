/**
 * Comprehensive luxury color system:
 * - Derives full theme palette from any primary hex
 * - Photorealistic SVG feColorMatrix for monochrome embossed envelope artwork
 * - Harmonized 3D Wax Seal palette (auto-derived from theme OR user-picked custom seal color)
 * - Harmonized Hero overlay typography colors (main + stepped secondary gradient)
 * - Fast HSV <-> Hex conversions for 60fps Canva/Photoshop-style color picking
 */

function clamp(n: number, min = 0, max = 255) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [45, 58, 46];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixRgb(a: [number, number, number], b: [number, number, number], weightB: number): [number, number, number] {
  const wA = 1 - weightB;
  return [a[0] * wA + b[0] * weightB, a[1] * wA + b[1] * weightB, a[2] * wA + b[2] * weightB];
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const [r255, g255, b255] = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r = 0,
    g = 0,
    b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function derivePaletteFromHex(primaryHex: string) {
  const base = hexToRgb(primaryHex);
  const black: [number, number, number] = [10, 12, 10];
  const white: [number, number, number] = [255, 255, 255];

  const primaryDark = rgbToHex(...mixRgb(base, black, 0.34));
  const accent = rgbToHex(...mixRgb(base, white, 0.22));
  const muted = rgbToHex(...mixRgb(base, white, 0.36));
  const surfaceAlt = rgbToHex(...mixRgb(base, white, 0.95));
  const cardBg = rgbToHex(...mixRgb(base, white, 0.975));

  return {
    primary: primaryHex,
    primaryDark,
    accent,
    muted,
    surfaceAlt,
    cardBg,
  };
}

/**
 * Given ANY color picked for a single text/element (even a bright or light one),
 * suggests a rich, readable, harmonious full-invitation theme palette that pairs
 * beautifully with that chosen color.
 */
export function deriveHarmoniousThemeFromElementColor(chosenHex: string) {
  const { h, s, v } = hexToHsv(chosenHex);
  // Ensure primary is rich & legible (not too washed-out or neon)
  const richS = Math.max(0.18, Math.min(0.68, s < 0.08 ? 0.14 : s));
  const richV = Math.max(0.2, Math.min(0.42, v > 0.65 ? 0.34 : v));
  const primary = hsvToHex(h, richS, richV);
  const pal = derivePaletteFromHex(primary);
  const bg = rgbToHex(...mixRgb(hexToRgb(primary), [255, 255, 255], 0.985));
  return {
    ...pal,
    bg,
  };
}

/**
 * Derives a photorealistic 3D wax-seal shade ramp that harmonizes cleanly
 * with the active theme (pearlescent theme-tinted ivory by default, or any
 * custom wax color selected by the user — e.g. gold, blush, pearl, burgundy).
 */
export function deriveSealPalette(primaryHex: string, customSealHex?: string) {
  const white: [number, number, number] = [255, 255, 255];
  const dark: [number, number, number] = [18, 18, 18];

  // Auto mode: soft pearlescent light shade tinted with the active theme primary
  const baseRgb = customSealHex
    ? hexToRgb(customSealHex)
    : mixRgb(hexToRgb(primaryHex), [250, 249, 246], 0.84);

  const lum = (0.299 * baseRgb[0] + 0.587 * baseRgb[1] + 0.114 * baseRgb[2]) / 255;
  const isLight = lum >= 0.58;

  const stop0 = rgbToHex(...mixRgb(baseRgb, white, isLight ? 0.82 : 0.42));
  const stop1 = rgbToHex(...mixRgb(baseRgb, white, isLight ? 0.55 : 0.2));
  const stop2 = rgbToHex(...baseRgb);
  const stop3 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.16 : 0.26));
  const stop4 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.3 : 0.48));

  const well0 = rgbToHex(...mixRgb(baseRgb, white, isLight ? 0.42 : 0.12));
  const well1 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.08 : 0.14));
  const well2 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.22 : 0.34));

  const glyph0 = rgbToHex(...mixRgb(baseRgb, white, isLight ? 0.92 : 0.62));
  const glyph1 = rgbToHex(...mixRgb(baseRgb, white, isLight ? 0.55 : 0.35));
  const glyph2 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.14 : 0.1));
  const glyph3 = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.3 : 0.3));

  const shadow = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.48 : 0.72));
  const ampStroke = rgbToHex(...mixRgb(baseRgb, dark, isLight ? 0.2 : 0.28));

  return {
    baseHex: stop2,
    stop0,
    stop1,
    stop2,
    stop3,
    stop4,
    well0,
    well1,
    well2,
    glyph0,
    glyph1,
    glyph2,
    glyph3,
    shadow,
    ampStroke,
  };
}

/**
 * Derives high-contrast, harmonious Hero overlay typography colors (main + stepped secondary)
 * from the active wax seal / theme color so text over the hero sky matches the palette.
 */
export function deriveHeroTextPalette(primaryHex: string, customSealHex?: string) {
  const white: [number, number, number] = [255, 255, 255];
  const sourceRgb = customSealHex ? hexToRgb(customSealHex) : hexToRgb(primaryHex);
  const lum = (0.299 * sourceRgb[0] + 0.587 * sourceRgb[1] + 0.114 * sourceRgb[2]) / 255;

  // Ensure crisp WCAG-AA+ legibility against twilight/golden skies while keeping a subtle theme/seal hue
  const heroMainRgb = lum > 0.78 ? mixRgb(sourceRgb, white, 0.55) : mixRgb(sourceRgb, white, 0.94);
  const heroSubRgb = lum > 0.78 ? mixRgb(sourceRgb, white, 0.38) : mixRgb(sourceRgb, white, 0.86);
  const heroTintRgb = mixRgb(sourceRgb, [14, 18, 16], 0.68);

  return {
    main: rgbToHex(...heroMainRgb),
    secondary: rgbToHex(...heroSubRgb),
    scrim: `rgba(${clamp(heroTintRgb[0])}, ${clamp(heroTintRgb[1])}, ${clamp(heroTintRgb[2])}, 0.52)`,
    scrimMid: `rgba(${clamp(heroTintRgb[0])}, ${clamp(heroTintRgb[1])}, ${clamp(heroTintRgb[2])}, 0.24)`,
  };
}

/**
 * Builds an SVG 5x4 feColorMatrix string that photorealistically recolors the
 * embossed monochrome dark-olive envelope art (`#2D3A2E`, base luminance ~0.215)
 * to ANY target primary hex color while preserving 100% of floral relief, paper
 * grain, shadows, highlights, and alpha edges.
 */
export function buildEnvelopeColorMatrix(primaryHex: string): string | null {
  const clean = (primaryHex || '').trim().toLowerCase();
  if (!clean || clean === '#2d3a2e') return null;

  const [r255, g255, b255] = hexToRgb(clean);
  const tr = r255 / 255;
  const tg = g255 / 255;
  const tb = b255 / 255;

  const baseLum = 0.215;
  const targetLum = 0.299 * tr + 0.587 * tg + 0.114 * tb;
  const maxGain = targetLum > 0.55 ? 0.85 / Math.max(0.01, Math.max(tr, tg, tb)) : 1 / baseLum;
  const scale = Math.min(1 / baseLum, maxGain);

  const f = (n: number) => n.toFixed(4);
  const rR = tr * scale * 0.299;
  const rG = tr * scale * 0.587;
  const rB = tr * scale * 0.114;

  const gR = tg * scale * 0.299;
  const gG = tg * scale * 0.587;
  const gB = tg * scale * 0.114;

  const bR = tb * scale * 0.299;
  const bG = tb * scale * 0.587;
  const bB = tb * scale * 0.114;

  return [
    `${f(rR)} ${f(rG)} ${f(rB)} 0 0`,
    `${f(gR)} ${f(gG)} ${f(gB)} 0 0`,
    `${f(bR)} ${f(bG)} ${f(bB)} 0 0`,
    `0 0 0 1 0`,
  ].join(' ');
}
