import { useMemo } from 'react';
import { mulberry32, useSafeId } from '../lib/shapes';
import { useLiveConfig } from '../liveConfig';

interface TornDividerProps {
  variant?: 1 | 2 | 3 | 4;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Generates an organic hand-torn paper edge path for light section transitions.
 */
function generateTornPaths(seedNumber: number, width = 1200, height = 140) {
  const rnd = mulberry32(seedNumber);
  const numSteps = 160;
  const dx = width / numSteps;

  const points: Array<[number, number]> = [];
  const fiberPoints: Array<[number, number]> = [];

  const phase1 = rnd() * Math.PI * 2;
  const phase2 = rnd() * Math.PI * 2;
  const phase3 = rnd() * Math.PI * 2;

  for (let i = 0; i <= numSteps; i++) {
    const x = i * dx;
    const u = i / numSteps;

    const macro =
      Math.sin(u * Math.PI * 2 + phase1) * 3.8 +
      Math.cos(u * Math.PI * 4 + phase2) * 2.2;

    const medium =
      Math.sin(u * Math.PI * 11 + phase3) * 1.8 +
      Math.cos(u * Math.PI * 19 + phase1) * 1.4;

    const micro = (rnd() - 0.5) * 3.2;
    const tuft = rnd() > 0.85 ? (rnd() - 0.4) * 2.5 : 0;

    const baseY = 20 + macro + medium + micro + tuft;
    const clampedY = Math.max(10, Math.min(30, baseY));

    points.push([Number(x.toFixed(1)), Number(clampedY.toFixed(1))]);

    const fiberY = Math.max(6, clampedY - (1.6 + rnd() * 2.0));
    fiberPoints.push([Number(x.toFixed(1)), Number(fiberY.toFixed(1))]);
  }

  let mainPath = `M 0,${height} L 0,${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    mainPath += ` L ${points[i][0]},${points[i][1]}`;
  }
  mainPath += ` L ${width},${height} Z`;

  let fiberPath = `M 0,${height} L 0,${fiberPoints[0][1]}`;
  for (let i = 1; i < fiberPoints.length; i++) {
    fiberPath += ` L ${fiberPoints[i][0]},${fiberPoints[i][1]}`;
  }
  fiberPath += ` L ${width},${height} Z`;

  let rimLine = `M 0,${fiberPoints[0][1]}`;
  for (let i = 1; i < fiberPoints.length; i++) {
    rimLine += ` L ${fiberPoints[i][0]},${fiberPoints[i][1]}`;
  }

  return { mainPath, fiberPath, rimLine };
}

const SEEDS: Record<number, number> = {
  1: 202711,
  2: 508492,
  3: 884719,
  4: 731945,
};

export function TornDivider({ variant = 1, tone = 'light', className = '' }: TornDividerProps) {
  const isDark = tone === 'dark';
  const { config } = useLiveConfig();
  const uid = useSafeId(`torn-fiber-${variant}-${tone}`);
  const seed = SEEDS[variant] ?? SEEDS[1];
  const { mainPath, fiberPath, rimLine } = useMemo(
    () => (isDark ? { mainPath: '', fiberPath: '', rimLine: '' } : generateTornPaths(seed, 1200, 140)),
    [seed, isDark]
  );

  if (isDark) {
    const filterId = `${uid}-paper-tear`;
    return (
      <div className={`torn-divider torn-divider--dark ${className}`} aria-hidden="true">
        <svg
          viewBox="0 0 1200 72"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Multi-octave fractal paper-fiber displacement for an authentic hand-torn deckle edge */}
            <filter id={filterId} x="-5%" y="-30%" width="110%" height="160%" colorInterpolationFilters="sRGB">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.018 0.08"
                numOctaves="4"
                seed="17"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="18"
                xChannelSelector="R"
                yChannelSelector="G"
                result="torn"
              />
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#111812" floodOpacity="0.32" />
            </filter>
          </defs>

          {/* Theme-synced footer backing (CSS var for 120fps live dragging) */}
          <rect x="0" y="0" width="1200" height="72" style={{ fill: `var(--brand-primary, ${config.theme.primary})` }} />

          {/* Upper section paper with hand-torn bottom edge */}
          <path
            d="M -40,-20 L 1240,-20 L 1240,36 C 1060,26 920,46 740,34 C 560,22 390,44 210,32 C 110,26 40,38 -40,34 Z"
            style={{ fill: `var(--brand-surface-alt, ${config.theme.surfaceAlt})` }}
            filter={`url(#${filterId})`}
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`torn-divider ${className}`} aria-hidden="true">
      <svg
        viewBox="0 -14 1200 78"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#f5f7f5" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* 1. Cotton pulp fiber fringe (peeking out from behind the torn paper edge) */}
        <path
          d={fiberPath}
          fill={`url(#${uid})`}
          className="torn-divider__fiber"
        />

        {/* 2. Micro frayed highlight along the fiber rim */}
        <path
          d={rimLine}
          fill="none"
          stroke="rgba(255, 255, 255, 0.75)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="torn-divider__rim"
        />

        {/* 3. Main torn paper sheet matching the section background */}
        <path
          d={mainPath}
          className="torn-divider__main"
        />
      </svg>
    </div>
  );
}
