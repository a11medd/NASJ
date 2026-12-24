import { useMemo, type CSSProperties, type KeyboardEvent } from 'react';
import type { Geo } from '../lib/geometry';
import { buildEnvelopeColorMatrix } from '../lib/colorTheme';
import { useSafeId } from '../lib/shapes';
import { useLang } from '../i18n';
import { Editable } from './Editable';
import { Flourish } from './Ornaments';
import { getLoc, useLiveConfig } from '../liveConfig';
import { useStudioLang } from '../studioI18n';
import { WaxSeal } from './WaxSeal';
import envelopeBack from '../assets/envelope-back.webp';
import leftFlapImg from '../assets/envelope-left-flap.webp';
import rightFlapImg from '../assets/envelope-right-flap.webp';

export const ENVELOPE_PRELOAD_URLS = [envelopeBack, leftFlapImg, rightFlapImg] as const;

let envelopePreloaded = false;

/** Preloads & decodes the 3 envelope WebP layers into browser cache so entering Studio is instant (0ms). */
export function preloadEnvelopeAssets() {
  if (envelopePreloaded || typeof window === 'undefined') return;
  envelopePreloaded = true;
  for (const src of ENVELOPE_PRELOAD_URLS) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }
}

export type Stage = 'sealed' | 'opening' | 'reveal' | 'done';

interface SceneProps {
  stage: Stage;
  geo: Geo;
  ready: boolean;
  studioMode?: boolean;
  editMode?: boolean;
  onOpen: () => void;
}

export function EnvelopeScene({ stage, geo, ready, studioMode = false, editMode = false, onOpen }: SceneProps) {
  const { t, lang, dir } = useLang();
  const { config, setConfig, setActiveEdit } = useLiveConfig();
  const { st } = useStudioLang();
  const { W, H, seal, sealTop, ctaTop, drop } = geo;
  const filterId = useSafeId('env-tint');
  const tintMatrix = useMemo(
    () => buildEnvelopeColorMatrix(config.theme.primary) || '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0',
    [config.theme.primary],
  );
  const artFilterStyle: CSSProperties = { filter: `url(#${filterId})` };

  const vars = {
    '--w': `${W}px`,
    '--h': `${H}px`,
    '--seal': `${seal}px`,
    '--seal-top': `${sealTop}px`,
    '--cta-top': `${ctaTop}px`,
    '--shift': '0px',
    '--drop': `${drop}px`,
  } as CSSProperties;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (editMode) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  const heroFormal = getLoc(config.envelopeHeroFormal, lang);
  const heroScript = getLoc(config.envelopeHeroScript, lang);
  const ctaText = getLoc(config.envelopeCta, lang);

  const openEnvelopeEditor = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setActiveEdit({
      id: 'envelope.body',
      label: `${st.tabEnvelope} & ${st.s3SealTitle}`,
      isEnvelope: true,
      isSeal: true,
      rect: {
        top: rect.top + rect.height * 0.2,
        left: rect.left + rect.width * 0.15,
        width: rect.width * 0.7,
        height: rect.height * 0.6,
      },
    });
  };

  return (
    <div
      className={`scene stage-${stage}${ready ? ' is-ready' : ''}${studioMode ? ' scene--studio' : ''}${editMode ? ' scene--edit' : ''}`}
      style={vars}
      dir="ltr"
    >
      {/* Hidden SVG color matrix filter — stays mounted so 120fps dragging updates it directly via DOM */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix data-envelope-tint="true" type="matrix" values={tintMatrix} />
          </filter>
        </defs>
      </svg>

      <div className="env-float">
        <div className="env-shift">
          <div
            className="envelope"
            role="button"
            tabIndex={stage === 'sealed' ? 0 : -1}
            aria-label={editMode ? `${st.edClickHint}: ${st.tabEnvelope}` : t.openAria}
            onClick={
              editMode
                ? (e) => {
                    const target = e.target as HTMLElement | null;
                    if (target?.closest('.editable-target')) return;
                    e.stopPropagation();
                    openEnvelopeEditor(e.currentTarget);
                  }
                : onOpen
            }
            onKeyDown={onKeyDown}
            title={editMode ? `${st.edClickHint}: ${st.tabEnvelope}` : undefined}
          >
            {/* Ambient drop shadow */}
            <div className="env-shadow" />

            {/* Envelope Back / Interior Liner */}
            <div className="env-back" style={{ backgroundColor: config.theme.primary }}>
              <img
                src={envelopeBack}
                alt=""
                className="env-back__img"
                style={artFilterStyle}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                draggable={false}
              />
            </div>

            {/* "You are cordially invited" announcement */}
            <div className="invited-hero" aria-hidden={stage === 'sealed'} dir={dir}>
              <div className="invited-hero__formal">{heroFormal}</div>
              <div className="invited-hero__script">{heroScript}</div>
            </div>

            {/* LEFT FLAP */}
            <div className="env-gate-flap env-gate-flap--left" aria-hidden="true">
              <div className="env-gate-flap__face env-gate-flap__face--front">
                <img
                  src={leftFlapImg}
                  alt=""
                  className="env-flap-art"
                  style={artFilterStyle}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  draggable={false}
                />
              </div>
            </div>

            {/* RIGHT FLAP (with wax seal affixed) */}
            <div className="env-gate-flap env-gate-flap--right">
              <div className="env-gate-flap__face env-gate-flap__face--front" aria-hidden="true">
                <img
                  src={rightFlapImg}
                  alt=""
                  className="env-flap-art"
                  style={artFilterStyle}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  draggable={false}
                />
              </div>

              {/* Wax seal mounted directly ON the right flap — clickable to edit color/initials in Edit Mode */}
              <div className="flap-seal">
                <span className="seal-halo" />
                <span className="seal-burst" />
                {editMode ? (
                  <Editable
                    id="envelope.waxSeal"
                    label={st.s3SealTitle}
                    isSeal
                    as="div"
                    className="seal-inner"
                  >
                    <WaxSeal
                      leftInitial={config.monogramLeft}
                      rightInitial={config.showCoupleAmpersand ? config.monogramRight : ''}
                    />
                  </Editable>
                ) : (
                  <div className="seal-inner">
                    <WaxSeal
                      leftInitial={config.monogramLeft}
                      rightInitial={config.showCoupleAmpersand ? config.monogramRight : ''}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Soft light sheen */}
            <div className="env-sheen" aria-hidden="true">
              <span />
            </div>

            {/* CTA Prompt ("اضغط لفتح الدعوة") — Editable color, font, size & position in Edit Mode AND persisted in Preview/Guest View */}
            <div className="env-cta">
              <span className="env-cta__fade lang-fade">
                <Editable
                  id="envelope.cta"
                  label={st.s3EnvelopeCta}
                  as="span"
                  className="env-cta__text"
                  value={ctaText}
                  onChangeText={(v) =>
                    setConfig((p) => ({
                      ...p,
                      envelopeCta: { ...p.envelopeCta, [lang]: v },
                    }))
                  }
                >
                  {ctaText}
                </Editable>
              </span>
              <Flourish
                className="env-cta__flourish"
                style={
                  config.elementStyles['envelope.cta']?.color
                    ? { color: config.elementStyles['envelope.cta'].color }
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
