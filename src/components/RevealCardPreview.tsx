import { useMemo, type CSSProperties } from 'react';
import leftFlapImg from '../assets/envelope-left-flap.webp';
import rightFlapImg from '../assets/envelope-right-flap.webp';
import { useLang } from '../i18n';
import { buildEnvelopeColorMatrix } from '../lib/colorTheme';
import { useSafeId } from '../lib/shapes';
import { getLoc, useLiveConfig } from '../liveConfig';
import { useStudioLang } from '../studioI18n';
import { Editable } from './Editable';
import { WaxSeal } from './WaxSeal';

/**
 * Interactive preview of the "Reveal Screen" (شاشة الفتح) that appears as the
 * envelope flaps part — synced to the active theme color and click-to-edit.
 */
export function RevealCardPreview() {
  const { lang, dir } = useLang();
  const { config, setConfig } = useLiveConfig();
  const { st } = useStudioLang();

  const filterId = useSafeId('reveal-env-tint');
  const tintMatrix = useMemo(
    () => buildEnvelopeColorMatrix(config.theme.primary) || '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0',
    [config.theme.primary],
  );
  const artFilterStyle: CSSProperties = { filter: `url(#${filterId})` };

  const heroFormal = getLoc(config.envelopeHeroFormal, lang);
  const heroScript = getLoc(config.envelopeHeroScript, lang);

  return (
    <div
      className="relative min-h-[calc(100vh-52px)] w-full flex flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{ backgroundColor: config.theme.bg }}
      dir="ltr"
    >
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix data-envelope-tint="true" type="matrix" values={tintMatrix} />
          </filter>
        </defs>
      </svg>

      {/* Opened Left Flap peeking on the left */}
      <div
        className="pointer-events-none select-none absolute left-[-6%] top-1/2 -translate-y-1/2 h-[86%] max-h-[680px] hidden sm:block opacity-95"
        aria-hidden="true"
      >
        <img
          src={leftFlapImg}
          alt=""
          style={artFilterStyle}
          className="h-full w-auto block drop-shadow-2xl"
          draggable={false}
        />
      </div>

      {/* Opened Right Flap + Wax Seal locked onto the exact 51% pointed tip of the right flap */}
      <div
        className="pointer-events-none select-none absolute right-[-6%] top-1/2 -translate-y-1/2 h-[86%] max-h-[680px] hidden sm:block opacity-95"
        aria-hidden="true"
      >
        <div className="relative h-full w-fit">
          <img
            src={rightFlapImg}
            alt=""
            style={artFilterStyle}
            className="h-full w-auto block drop-shadow-2xl"
            draggable={false}
          />
          <div className="absolute left-[51%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-[112px] h-[112px]">
            <WaxSeal
              leftInitial={config.monogramLeft}
              rightInitial={config.showCoupleAmpersand ? config.monogramRight : ''}
            />
          </div>
        </div>
      </div>

      {/* Central Luxury White Reveal Card */}
      <div
        dir={dir}
        className="relative z-10 w-full max-w-[420px] aspect-[3/4.2] rounded-xl bg-white border border-stone-200/90 shadow-[0_24px_60px_rgba(0,0,0,0.14)] flex flex-col items-center justify-center px-6 sm:px-8 text-center overflow-hidden"
      >
        <Editable
          id="envelope.heroFormal"
          label={st.s3RevealLine1}
          as="div"
          className="invited-hero__formal"
          value={heroFormal}
          onChangeText={(v) =>
            setConfig((p) => ({
              ...p,
              envelopeHeroFormal: { ...p.envelopeHeroFormal, [lang]: v },
            }))
          }
        >
          {heroFormal}
        </Editable>

        <Editable
          id="envelope.heroScript"
          label={st.s3RevealLine2}
          as="div"
          className="invited-hero__script"
          value={heroScript}
          onChangeText={(v) =>
            setConfig((p) => ({
              ...p,
              envelopeHeroScript: { ...p.envelopeHeroScript, [lang]: v },
            }))
          }
        >
          {heroScript}
        </Editable>
      </div>

      <p className="relative z-10 mt-5 text-xs text-stone-500 font-sans">
        {st.revealEditHint}
      </p>
    </div>
  );
}
