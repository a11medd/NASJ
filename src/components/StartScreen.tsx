import { useEffect, useState } from 'react';
import { derivePaletteFromHex } from '../lib/colorTheme';
import {
  AVAILABLE_LANGUAGES,
  buildOccasionPatch,
  getOccasionCoverImage,
  useLiveConfig,
  type PlanTier,
} from '../liveConfig';
import { STUDIO_LANGUAGES, useStudioLang, type StudioLangCode } from '../studioI18n';
import { BrandLogo } from './BrandLogo';
import { preloadEnvelopeAssets } from './Envelope';
import { PRICING_PACKAGES, TEMPLATE_DEMOS, type TemplateDemo } from './StorefrontModal';

interface StartScreenProps {
  onStartStudio: (plan: PlanTier) => void;
}

/**
 * NASJ (نَسج.) Classic Editorial Entry Screen:
 * Palette:
 * - Navy:        #182437
 * - Ivory:       #F8F4EC
 * - Burnt Orange:#C45116
 * - Warm Orange: #F28C45
 * - Warm Beige:  #D9C7B0
 */
export function StartScreen({ onStartStudio }: StartScreenProps) {
  const { setConfig } = useLiveConfig();
  const { studioLang, setStudioLang, studioDir, st } = useStudioLang();
  const isAr = studioLang === 'ar';

  const [selectedTplId, setSelectedTplId] = useState<string>(TEMPLATE_DEMOS[0].id);
  const [tplFilter, setTplFilter] = useState<'all' | 'couples' | 'events'>('all');
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('vip');

  // Warm the 3 envelope WebP assets + CustomizerPanel chunk in background while user browses templates
  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadEnvelopeAssets();
      void import('./CustomizerPanel');
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleTemplates = TEMPLATE_DEMOS.filter((t) => tplFilter === 'all' || t.category === tplFilter);

  const selectedTpl: TemplateDemo =
    TEMPLATE_DEMOS.find((t) => t.id === selectedTplId) || TEMPLATE_DEMOS[0];

  const handleContinue = () => {
    const occPatch = buildOccasionPatch(selectedTpl.occasion);
    const derived = derivePaletteFromHex(selectedTpl.primary);
    const preferredSingleLang =
      AVAILABLE_LANGUAGES.find((l) => l.code === studioLang) || AVAILABLE_LANGUAGES[0];
    setConfig((prev) => ({
      ...prev,
      ...occPatch,
      plan: selectedPlan,
      languages:
        selectedPlan === 'basic'
          ? [preferredSingleLang]
          : prev.languages.length >= 2
            ? prev.languages
            : [preferredSingleLang, preferredSingleLang.code === 'ar' ? AVAILABLE_LANGUAGES[0] : AVAILABLE_LANGUAGES[1]],
      music:
        selectedPlan === 'basic'
          ? { ...(occPatch.music || prev.music), enabled: false, url: '' }
          : occPatch.music || prev.music,
      theme: {
        ...derived,
        bg: selectedTpl.bg,
        surfaceAlt: selectedTpl.surfaceAlt,
        cardBg: derived.cardBg,
        sealColor: '',
      },
      elementStyles: {},
    }));
    onStartStudio(selectedPlan);
  };

  const selectedPkg = PRICING_PACKAGES.find((p) => p.id === selectedPlan) || PRICING_PACKAGES[1];
  const selectedPkgName = selectedPlan === 'vip' ? st.pkgVipName : st.pkgBasicName;

  return (
    <div
      dir={studioDir}
      className="min-h-screen flex flex-col font-sans"
      style={{
        backgroundColor: '#F8F4EC',
        color: '#182437',
      }}
    >
      {/* Classic Editorial Top Masthead: Logo | Centered «صمّم لحظتك مع نَسج.» | Language */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(248, 244, 236, 0.94)',
          borderBottom: '1px solid #D9C7B0',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 min-h-16 py-2.5 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-x-3 gap-y-1.5">
          <div className="justify-self-start">
            <BrandLogo
              size="md"
              tone="dark"
              title={st.homeBtnLabel}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
          </div>

          <h1
            className="col-span-2 sm:col-span-1 order-3 sm:order-2 text-center text-lg sm:text-2xl font-bold leading-snug"
            style={{
              color: '#182437',
              fontFamily: isAr ? "'Amiri', Georgia, serif" : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            }}
          >
            {isAr ? (
              <>
                صمّم لحظتك مع{' '}
                <span className="inline-flex items-baseline">
                  <span
                    style={{
                      fontFamily: "'Aref Ruqaa', serif",
                      color: '#182437',
                      fontSize: '1.14em',
                    }}
                  >
                    نَسج
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ms-0.5 mb-0.5"
                    style={{ background: 'linear-gradient(135deg, #F28C45 0%, #C45116 100%)' }}
                  />
                </span>
              </>
            ) : (
              <>
                {st.startHeroTitle}
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ms-1 mb-0.5"
                  style={{ background: 'linear-gradient(135deg, #F28C45 0%, #C45116 100%)' }}
                />
              </>
            )}
          </h1>

          <div className="order-2 sm:order-3 justify-self-end">
            <select
              aria-label={st.siteLangLabel}
              value={studioLang}
              onChange={(e) => setStudioLang(e.target.value as StudioLangCode)}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none transition"
              style={{
                backgroundColor: '#FFFDF9',
                border: '1px solid #D9C7B0',
                color: '#182437',
              }}
            >
              {STUDIO_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-10">
        {/* Step 1: Template Selection */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.7)' }}>
            <div className="flex items-center gap-3">
              <span
                className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: '#182437',
                  color: '#F8F4EC',
                  border: '1.5px solid #C45116',
                }}
              >
                {isAr ? '١' : '1'}
              </span>
              <div>
                <h2
                  className="text-lg sm:text-2xl font-bold"
                  style={{
                    color: '#182437',
                    fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {st.startStep1Title}
                </h2>
                <p className="text-xs" style={{ color: '#5A6475' }}>
                  {st.startStep1Sub}
                </p>
              </div>
            </div>

            {/* Classic Editorial Occasion Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  ['all', st.tplFilterAll],
                  ['couples', st.tplFilterCouples],
                  ['events', st.tplFilterEvents],
                ] as Array<['all' | 'couples' | 'events', string]>
              ).map(([key, label]) => {
                const isActive = tplFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTplFilter(key)}
                    className="nasj-btn-hover rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer transition duration-150"
                    style={
                      isActive
                        ? { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #C45116' }
                        : { backgroundColor: '#FFFDF9', color: '#182437', border: '1px solid #D9C7B0' }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div key={tplFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 nasj-step-enter">
            {visibleTemplates.map((tpl) => {
              const active = selectedTplId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTplId(tpl.id)}
                  className="nasj-card-hover group rounded-2xl overflow-hidden text-start transition duration-200 ease-out active:scale-[0.985] cursor-pointer flex flex-col"
                  style={{
                    backgroundColor: '#FFFDF9',
                    border: active ? '2px solid #C45116' : '1px solid #D9C7B0',
                    boxShadow: active
                      ? '0 14px 32px -12px rgba(196, 81, 22, 0.28), 0 0 0 2px rgba(242, 140, 69, 0.2)'
                      : '0 6px 18px -10px rgba(24, 36, 55, 0.1)',
                    transform: active ? 'translateY(-2px)' : undefined,
                  }}
                >
                  <div className="relative h-44 w-full overflow-hidden" style={{ backgroundColor: tpl.primary }}>
                    <img
                      src={getOccasionCoverImage(tpl.occasion)}
                      alt=""
                      className="w-full h-full object-cover object-[50%_62%] group-hover:scale-105 transition duration-500 opacity-90"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(180deg, ${tpl.primary}99 0%, ${tpl.primary}22 50%, ${tpl.primary}d4 100%)`,
                      }}
                    />
                    <span
                      className="absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs"
                      style={{
                        backgroundColor: 'rgba(248, 244, 236, 0.94)',
                        color: '#182437',
                        border: '1px solid rgba(217, 199, 176, 0.8)',
                      }}
                    >
                      {tpl.badges[studioLang]}
                    </span>
                    {active && (
                      <span
                        className="absolute top-3 left-3 w-6 h-6 rounded-full text-white flex items-center justify-center text-xs font-bold shadow"
                        style={{ backgroundColor: '#C45116' }}
                      >
                        ✓
                      </span>
                    )}
                    <div className="absolute bottom-3 inset-x-3 text-white">
                      <p className="text-sm font-bold leading-snug">{tpl.names[studioLang]}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className="w-3 h-3 rounded-full border border-white/75"
                          style={{ backgroundColor: tpl.primary }}
                        />
                        <span className="text-[10.5px] opacity-90">{st.occasionLabels[tpl.occasion]}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Plan Selection (الباقة الأساسية vs باقة VIP) */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 pb-2" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.7)' }}>
            <span
              className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
              style={{
                backgroundColor: '#182437',
                color: '#F8F4EC',
                border: '1.5px solid #C45116',
              }}
            >
              {isAr ? '٢' : '2'}
            </span>
            <div>
              <h2
                className="text-lg sm:text-2xl font-bold"
                style={{
                  color: '#182437',
                  fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                }}
              >
                {st.startStep2Title}
              </h2>
              <p className="text-xs" style={{ color: '#5A6475' }}>
                {st.startStep2Sub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PRICING_PACKAGES.map((pkg) => {
              const planKey: PlanTier = pkg.id;
              const active = selectedPlan === planKey;
              const pkgName = planKey === 'basic' ? st.pkgBasicName : st.pkgVipName;
              const feats = planKey === 'basic' ? st.pkgBasicFeatures : st.pkgVipFeatures;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPlan(planKey)}
                  className="nasj-card-hover relative rounded-2xl p-6 text-start transition duration-200 ease-out active:scale-[0.99] cursor-pointer"
                  style={{
                    backgroundColor: active ? '#FFFDF9' : 'rgba(255, 253, 249, 0.72)',
                    border: active ? '2px solid #182437' : '1px solid #D9C7B0',
                    boxShadow: active
                      ? '0 18px 36px -18px rgba(24, 36, 55, 0.24)'
                      : '0 4px 14px -8px rgba(24, 36, 55, 0.08)',
                  }}
                >
                  {pkg.popular && (
                    <span
                      className="absolute -top-3 left-5 rounded-full text-white px-3.5 py-0.5 text-[10.5px] font-bold shadow-xs"
                      style={{
                        background: 'linear-gradient(135deg, #F28C45 0%, #C45116 100%)',
                      }}
                    >
                      {st.s4MostPopular}
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.6)' }}>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                        style={{
                          borderColor: active ? '#C45116' : '#D9C7B0',
                          backgroundColor: active ? '#C45116' : 'transparent',
                          color: '#ffffff',
                        }}
                      >
                        {active && <span className="text-[10px]">✓</span>}
                      </span>
                      <h3
                        className="text-lg font-bold"
                        style={{
                          color: '#182437',
                          fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                        }}
                      >
                        {pkgName}
                      </h3>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="text-2xl font-extrabold" style={{ color: '#182437' }}>
                        {pkg.priceEgp}
                      </span>
                      <span className="text-xs font-semibold mx-1" style={{ color: '#C45116' }}>
                        {st.s4Currency}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-xs" style={{ color: '#2E3A4D' }}>
                    {feats.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold shrink-0" style={{ color: '#C45116' }}>
                          ✓
                        </span>
                        <span className="leading-relaxed">{f}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary Launch CTA */}
        <div className="pt-2 pb-4 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto min-w-[300px] rounded-2xl px-9 py-4 text-sm font-bold text-[#F8F4EC] shadow-lg hover:shadow-xl hover:brightness-110 active:scale-[0.98] transition duration-150 ease-out cursor-pointer flex items-center justify-center gap-2.5"
            style={{
              backgroundColor: '#C45116',
              border: '1px solid #F28C45',
            }}
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: '#F8F4EC' }}
            />
            <span>{`${st.startCtaPrefix} — ${selectedPkgName} (${selectedPkg.priceEgp} ${st.s4Currency})`}</span>
          </button>
          <p className="text-[11.5px]" style={{ color: '#5A6475' }}>
            {st.startFooterNote}
          </p>
        </div>
      </main>
    </div>
  );
}
