import {
  buildEnvelopeColorMatrix,
  deriveHeroTextPalette,
  derivePaletteFromHex,
  deriveSealPalette,
} from './colorTheme';

const IDENTITY_MATRIX = '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0';

/**
 * Applies theme CSS variables + wax seal variables + hero typography variables +
 * envelope SVG feColorMatrix directly to the DOM with ZERO React re-renders.
 * Powers buttery 60–120fps live preview while dragging in ProColorPicker.
 */
export function applyLiveThemeToDom(opts: {
  primary?: string;
  bg?: string;
  surfaceAlt?: string;
  cardBg?: string;
  sealColor?: string;
  currentPrimary?: string;
  currentSealColor?: string;
}) {
  if (typeof document === 'undefined') return;
  const r = document.documentElement.style;

  const effectivePrimary = opts.primary || opts.currentPrimary || '#2D3A2E';
  const effectiveSeal = opts.sealColor !== undefined ? opts.sealColor : opts.currentSealColor || '';

  if (opts.primary) {
    const pal = derivePaletteFromHex(opts.primary);
    r.setProperty('--brand-primary', pal.primary);
    r.setProperty('--brand-primary-dark', pal.primaryDark);
    r.setProperty('--brand-accent', pal.accent);
    r.setProperty('--brand-muted', pal.muted);
    if (!opts.surfaceAlt) r.setProperty('--brand-surface-alt', pal.surfaceAlt);
    if (!opts.cardBg) r.setProperty('--brand-card-bg', pal.cardBg);

    // Update envelope embossed tint filter directly without re-rendering React
    const mat = buildEnvelopeColorMatrix(opts.primary) || IDENTITY_MATRIX;
    document.querySelectorAll<SVGFEColorMatrixElement>('feColorMatrix[data-envelope-tint="true"]').forEach((el) => {
      el.setAttribute('values', mat);
    });
  }

  if (opts.bg) {
    r.setProperty('--brand-bg', opts.bg);
  }

  if (opts.surfaceAlt) {
    r.setProperty('--brand-surface-alt', opts.surfaceAlt);
  }

  if (opts.cardBg) {
    r.setProperty('--brand-card-bg', opts.cardBg);
  }

  if (opts.primary || opts.sealColor !== undefined) {
    const sealPal = deriveSealPalette(effectivePrimary, effectiveSeal);
    const heroPal = deriveHeroTextPalette(effectivePrimary, effectiveSeal);

    r.setProperty('--brand-seal', sealPal.baseHex);
    r.setProperty('--seal-stop0', sealPal.stop0);
    r.setProperty('--seal-stop1', sealPal.stop1);
    r.setProperty('--seal-stop2', sealPal.stop2);
    r.setProperty('--seal-stop3', sealPal.stop3);
    r.setProperty('--seal-stop4', sealPal.stop4);
    r.setProperty('--seal-well0', sealPal.well0);
    r.setProperty('--seal-well1', sealPal.well1);
    r.setProperty('--seal-well2', sealPal.well2);
    r.setProperty('--seal-glyph0', sealPal.glyph0);
    r.setProperty('--seal-glyph1', sealPal.glyph1);
    r.setProperty('--seal-glyph2', sealPal.glyph2);
    r.setProperty('--seal-glyph3', sealPal.glyph3);
    r.setProperty('--seal-shadow', sealPal.shadow);
    r.setProperty('--seal-amp-stroke', sealPal.ampStroke);

    r.setProperty('--brand-hero-main', heroPal.main);
    r.setProperty('--brand-hero-secondary', heroPal.secondary);
    r.setProperty('--brand-hero-scrim', heroPal.scrim);
    r.setProperty('--brand-hero-scrim-mid', heroPal.scrimMid);
  }
}

/**
 * Applies a live color preview directly to a single editable element in the DOM
 * during color-picker dragging (zero React re-renders).
 */
export function applyLiveElementColorToDom(editId: string, hex: string) {
  if (typeof document === 'undefined') return;
  const el = document.querySelector<HTMLElement>(`[data-edit-id="${CSS.escape(editId)}"]`);
  if (el) {
    el.style.color = hex;
    el.style.webkitTextFillColor = hex;
  }
}
