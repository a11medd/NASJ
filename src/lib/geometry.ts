/**
 * Envelope + card geometry. Derived dynamically from viewport width, height,
 * and orientation (portrait & landscape on phones, tablets, and desktops)
 * so the gatefold envelope ALWAYS preserves its elegant vertical proportions.
 */
export interface Geo {
  W: number;
  H: number;
  flapH: number;
  vTip: number;
  seal: number;
  sealTop: number;
  ctaTop: number;
  cardW: number;
  innerW: number;
  k: number;
  cardLeft: number;
  cardTop: number;
  cardHpx: number;
  rise: number;
  shift: number;
  drop: number;
}

export function readViewport() {
  const vw = Math.round(window.visualViewport?.width || document.documentElement.clientWidth || window.innerWidth);
  const vh = Math.round(window.visualViewport?.height || window.innerHeight);
  return { vw, vh };
}

export function computeGeo({ vw, vh }: { vw: number; vh: number }): Geo {
  const isPortraitPhone = vw <= 600 && vh > vw;
  const isShortLandscape = vh <= 560 && vw > vh;

  let W: number;
  let H: number;

  if (isPortraitPhone) {
    W = vw;
    H = vh;
  } else if (isShortLandscape) {
    // Landscape phone / short screen: keep vertical gatefold proportion inside viewport height
    H = Math.max(240, Math.round(vh * 0.88));
    W = Math.min(Math.round(H / 1.56), Math.round(vw * 0.86));
  } else {
    // Tablet & Desktop (portrait or landscape)
    const maxH = Math.round(vh * 0.86);
    const maxW = Math.round(Math.min(420, vw * 0.9));
    W = Math.min(maxW, Math.round(maxH / 1.58));
    H = Math.min(maxH, Math.round(W * 1.72));
  }

  const flapH = Math.round(H * 0.5);
  const vTip = Math.round(H * 0.5);

  const seal = Math.round(Math.min(W * (isPortraitPhone ? 0.34 : 0.36), isPortraitPhone ? 132 : 140));
  const sealCY = Math.round(H * 0.5);
  const sealTop = sealCY - Math.round(seal / 2);
  const ctaTop = Math.round(sealCY + seal / 2 + (isShortLandscape ? 12 : isPortraitPhone ? 22 : 28));

  const cardW = Math.round(Math.max(240, Math.min(vw - 24, 520)));
  const innerW = Math.round(W * 0.9);
  const k = innerW / cardW;
  const cardLeft = Math.round((W - innerW) / 2);
  const cardTop = Math.round(H * (isPortraitPhone ? 0.05 : 0.06));
  const visH = H * 0.94 - cardTop;
  const cardHpx = Math.round(visH / k);
  const rise = Math.round(H * (isPortraitPhone ? 0.46 : 0.5));

  const envTop = (vh - H) / 2;
  const shift = Math.max(Math.round(H * 0.05), Math.round(rise - cardTop + 16 - envTop));
  const drop = Math.round(vh * 0.95);

  return { W, H, flapH, vTip, seal, sealTop, ctaTop, cardW, innerW, k, cardLeft, cardTop, cardHpx, rise, shift, drop };
}

export function insetTrianglePoints(W: number, h: number, d: number) {
  const L = Math.hypot(W / 2, h);
  const nx = h / L;
  const ny = -(W / 2) / L;
  const t0 = (-d * ny) / h;
  const x0 = t0 * (W / 2) + d * nx;
  const t1 = (W / 2 - d * nx) / (W / 2);
  const yTip = t1 * h + d * ny;
  const f = (n: number) => n.toFixed(1);
  return `${f(x0)},0 ${f(W / 2)},${f(yTip)} ${f(W - x0)},0`;
}
