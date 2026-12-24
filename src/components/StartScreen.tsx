import { useEffect, useState } from 'react';
import { useLang } from '../i18n';
import { derivePaletteFromHex } from '../lib/colorTheme';
import {
  AVAILABLE_LANGUAGES,
  buildOccasionPatch,
  useLiveConfig,
  type OccasionId,
  type PlanTier,
} from '../liveConfig';
import { STUDIO_LANGUAGES, useStudioLang, type StudioLangCode } from '../studioI18n';
import { BrandLogo } from './BrandLogo';
import { WhatsAppSupportButton } from './WhatsAppSupportButton';
import { preloadEnvelopeAssets } from './Envelope';
import { PRICING_PACKAGES, TEMPLATE_DEMOS, type TemplateDemo } from '../lib/catalog';
import { rotateOrderIdIfPaid } from '../lib/paymentGate';
import {
  IPhoneMockup,
  NasjButton,
  SlidingPillGroup,
} from './ui/NasjPrimitives';

interface StartScreenProps {
  onStartStudio: (plan: PlanTier) => void;
  onPreviewTemplate: (plan: PlanTier) => void;
}

const OCCASION_FILTERS: Array<'all' | OccasionId> = [
  'all',
  'wedding',
  'engagement',
  'katb_ketab',
  'birthday',
  'graduation',
  'baby_shower',
  'custom',
];

/**
 * NASJ (نَسج.) Editorial Template Gallery & Plan Comparison:
 * - Warm orange (#C45116) brand accents paired with classic editorial navy (#182437) & ivory (#F8F4EC)
 * - Sliding orange pill navigation across occasion categories
 * - Selected template card turns directly into an orange "تعديل الدعوة" action (zero duplicate status buttons)
 * - Single unified Fixed Bottom Launch Dock on BOTH Desktop & Mobile
 */
export function StartScreen({ onStartStudio, onPreviewTemplate }: StartScreenProps) {
  const { setConfig } = useLiveConfig();
  const { switchLang } = useLang();
  const { studioLang, setStudioLang, studioDir, st } = useStudioLang();
  const isAr = studioLang === 'ar';

  const [selectedTplId, setSelectedTplId] = useState<string | null>(null);
  const [occasionFilter, setOccasionFilter] = useState<'all' | OccasionId>('all');
  const [selectedPlan, setSelectedPlan] = useState<PlanTier | null>(null);
  const [expandedPlans, setExpandedPlans] = useState<Record<PlanTier, boolean>>({
    basic: true,
    vip: true,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadEnvelopeAssets();
      void import('./CustomizerPanel');
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleTemplates = TEMPLATE_DEMOS.filter(
    (t) => occasionFilter === 'all' || t.occasion === occasionFilter,
  );
  const selectedTpl: TemplateDemo | null = selectedTplId
    ? TEMPLATE_DEMOS.find((t) => t.id === selectedTplId) || null
    : null;

  const applyTemplateToConfig = (tplToUse: TemplateDemo, planToUse: PlanTier) => {
    const occPatch = buildOccasionPatch(tplToUse.occasion);
    const derived = derivePaletteFromHex(tplToUse.primary);
    const preferredPrimary =
      AVAILABLE_LANGUAGES.find((l) => l.code === studioLang) || AVAILABLE_LANGUAGES[0];
    const defaultSecondary =
      preferredPrimary.code === 'ar'
        ? AVAILABLE_LANGUAGES.find((l) => l.code === 'en') || AVAILABLE_LANGUAGES[0]
        : AVAILABLE_LANGUAGES.find((l) => l.code === 'ar') || AVAILABLE_LANGUAGES[1];

    setConfig((prev) => ({
      ...prev,
      ...occPatch,
      plan: planToUse,
      languages:
        planToUse === 'basic'
          ? [preferredPrimary]
          : [preferredPrimary, defaultSecondary],
      music:
        planToUse === 'basic'
          ? { ...(occPatch.music || prev.music), enabled: false, url: '' }
          : occPatch.music || prev.music,
      theme: {
        ...derived,
        bg: tplToUse.bg,
        surfaceAlt: tplToUse.surfaceAlt,
        cardBg: derived.cardBg,
        sealColor: '',
      },
      elementStyles: {},
    }));
    switchLang(preferredPrimary.code);
  };

  const scrollToPlanSection = () => {
    document.getElementById('step2-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTemplateSection = () => {
    document.getElementById('step1-templates')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const launchWithTemplate = (tplToUse: TemplateDemo | null) => {
    if (!tplToUse) {
      scrollToTemplateSection();
      return;
    }
    setSelectedTplId(tplToUse.id);
    if (!selectedPlan) {
      scrollToPlanSection();
      return;
    }
    rotateOrderIdIfPaid();
    applyTemplateToConfig(tplToUse, selectedPlan);
    onStartStudio(selectedPlan);
  };

  const previewTemplateLive = (tplToUse: TemplateDemo) => {
    const previewPlan: PlanTier = selectedPlan || 'vip';
    setSelectedTplId(tplToUse.id);
    applyTemplateToConfig(tplToUse, previewPlan);
    onPreviewTemplate(previewPlan);
  };

  const selectedPkg = selectedPlan ? PRICING_PACKAGES.find((p) => p.id === selectedPlan) || null : null;
  const selectedPkgName =
    selectedPlan === 'vip' ? st.pkgVipName : selectedPlan === 'basic' ? st.pkgBasicName : null;

  const togglePlanDetails = (planId: PlanTier, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedPlans((prev) => ({ ...prev, [planId]: !prev[planId] }));
  };

  const occasionItems = OCCASION_FILTERS.map((occ) => ({
    id: occ,
    label: occ === 'all' ? `${st.tplFilterAllShort} (${TEMPLATE_DEMOS.length})` : st.occasionLabels[occ],
  }));

  return (
    <div
      dir={studioDir}
      onClick={(e) => {
        if (!selectedTplId) return;
        const target = e.target as HTMLElement | null;
        if (
          target?.closest('[data-tpl-card]') ||
          target?.closest('#step2-plans') ||
          target?.closest('header') ||
          target?.closest('[data-launch-dock]') ||
          target?.closest('button') ||
          target?.closest('a')
        ) {
          return;
        }
        setSelectedTplId(null);
      }}
      className="min-h-screen flex flex-col font-sans pb-28 sm:pb-32"
      style={{
        backgroundColor: '#F8F4EC',
        color: '#182437',
      }}
    >
      {/* Calm Editorial Masthead */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(248, 244, 236, 0.94)',
          borderBottom: '1px solid #D9C7B0',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-12 sm:min-h-16 py-1.5 sm:py-2.5 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-x-3 gap-y-1">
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
              className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45116]/40 transition"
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

        {/* Sticky Navy -> Orange Occasion Categories Pill Bar with Smooth Mobile Scroll Fade */}
        <div
          style={{
            borderTop: '1px solid rgba(217, 199, 176, 0.55)',
            backgroundColor: 'rgba(255, 253, 249, 0.78)',
          }}
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex justify-start sm:justify-center overflow-x-auto nasj-no-scrollbar nasj-scroll-fade">
            <SlidingPillGroup
              tone="dark"
              items={occasionItems}
              value={occasionFilter}
              onChange={setOccasionFilter}
              ariaLabel={st.startStep1Title}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14 sm:space-y-16">
        {/* ─── STAGE 1: Editorial iPhone Mockup Template Gallery ─── */}
        <section id="step1-templates" className="space-y-6 scroll-mt-36" aria-labelledby="step1-heading">
          <div className="flex flex-col gap-4 pb-4" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.7)' }}>
            <div className="flex items-start gap-3">
              <span
                className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: '#182437', color: '#F8F4EC', border: '1.5px solid #C45116' }}
              >
                {isAr ? '١' : '1'}
              </span>
              <div className="space-y-1">
                <h2
                  id="step1-heading"
                  className="text-xl sm:text-[26px] font-bold leading-snug"
                  style={{
                    color: '#182437',
                    fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {st.startStep1Title}
                </h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed" style={{ color: '#5A6475' }}>
                  {st.startStep1Sub}
                </p>
              </div>
            </div>
          </div>

          <div
            key={occasionFilter}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 nasj-step-enter"
          >
            {visibleTemplates.map((tpl) => {
              const active = selectedTplId === tpl.id;
              return (
                <article
                  key={tpl.id}
                  data-tpl-card="true"
                  onClick={() => setSelectedTplId(tpl.id)}
                  className="nasj-card-hover group rounded-3xl overflow-hidden transition duration-200 ease-out cursor-pointer flex flex-col"
                  style={{
                    backgroundColor: '#FFFDF9',
                    border: active ? '2px solid #C45116' : '1px solid #DFD3C3',
                  }}
                >
                  <div
                    className="relative px-5 pt-7 pb-6 flex items-center justify-center"
                    style={{ backgroundColor: active ? '#F2E7DA' : '#F4EFE6' }}
                  >
                    {active ? (
                      <span
                        className="absolute top-3.5 start-3.5 rounded-full px-3 py-0.5 text-[10.5px] font-semibold"
                        style={{ backgroundColor: '#C45116', color: '#F8F4EC' }}
                      >
                        ✓ {st.tplSelectedBadge}
                      </span>
                    ) : tpl.featured ? (
                      <span
                        className="absolute top-3.5 start-3.5 rounded-full px-3 py-0.5 text-[10.5px] font-semibold"
                        style={{ backgroundColor: '#FFFDF9', color: '#C45116', border: '1px solid rgba(196, 81, 22, 0.35)' }}
                      >
                        {tpl.badges[studioLang]}
                      </span>
                    ) : null}

                    <IPhoneMockup template={tpl} lang={studioLang} size="card" />
                  </div>

                  {/* Clean Metadata & 2 Distinct Actions: Preview + Select/Edit Invitation */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <h3
                          className="text-base font-bold text-[#182437] leading-snug truncate"
                          style={{
                            fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                          }}
                        >
                          {tpl.names[studioLang]}
                        </h3>
                        <p className="text-xs text-[#5A6475] truncate">
                          {st.occasionLabels[tpl.occasion]}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-full shrink-0 mt-1 border border-[#D9C7B0]"
                        style={{ backgroundColor: tpl.primary }}
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#E6DCD0]">
                      <NasjButton
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          previewTemplateLive(tpl);
                        }}
                      >
                        {st.tplPreviewBtn}
                      </NasjButton>
                      <NasjButton
                        variant={active ? 'orange' : 'primary'}
                        size="sm"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (active) {
                            launchWithTemplate(tpl);
                          } else {
                            setSelectedTplId(tpl.id);
                          }
                        }}
                      >
                        {active
                          ? selectedPlan
                            ? st.tplEditInviteBtn
                            : st.startChoosePlanFirstBtn
                          : st.tplSelectThisBtn}
                      </NasjButton>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ─── STAGE 2: Side-by-Side Basic (499 EGP) vs VIP (899 EGP) Comparison (No Default Selection!) ─── */}
        <section
          id="step2-plans"
          className="space-y-6 scroll-mt-36"
          aria-labelledby="step2-heading"
        >
          <div className="flex items-start gap-3 pb-4" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.7)' }}>
            <span
              className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
              style={{ backgroundColor: '#182437', color: '#F8F4EC', border: '1.5px solid #C45116' }}
            >
              {isAr ? '٢' : '2'}
            </span>
            <div className="space-y-1">
              <h2
                id="step2-heading"
                className="text-xl sm:text-[26px] font-bold leading-snug"
                style={{
                  color: '#182437',
                  fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                }}
              >
                {st.startStep2Title}
              </h2>
              <p className="text-xs sm:text-[13.5px] leading-relaxed" style={{ color: '#5A6475' }}>
                {st.startStep2Sub}
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-labelledby="step2-heading"
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start"
          >
            {PRICING_PACKAGES.map((pkg) => {
              const planKey: PlanTier = pkg.id;
              const active = selectedPlan === planKey;
              const expanded = expandedPlans[planKey];
              const pkgName = planKey === 'basic' ? st.pkgBasicName : st.pkgVipName;
              const feats = planKey === 'basic' ? st.pkgBasicFeatures : st.pkgVipFeatures;
              const summaryTag = planKey === 'basic' ? st.planBasicSummaryTag : st.planVipSummaryTag;

              return (
                <article
                  key={pkg.id}
                  role="radio"
                  aria-checked={active}
                  tabIndex={0}
                  onClick={() => setSelectedPlan(planKey)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPlan(planKey);
                    }
                  }}
                  className="nasj-card-hover relative rounded-3xl p-6 text-start transition duration-200 cursor-pointer flex flex-col gap-4 focus-visible:outline-2 focus-visible:outline-[#C45116] focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: active ? '#FFFDF9' : 'rgba(255, 253, 249, 0.72)',
                    border: active ? '2px solid #C45116' : '1px solid #DFD3C3',
                  }}
                >
                  {pkg.popular && (
                    <span
                      className="absolute -top-3 start-6 rounded-full px-3.5 py-0.5 text-[10.5px] font-semibold"
                      style={{ backgroundColor: '#C45116', color: '#F8F4EC' }}
                    >
                      {st.s4MostPopular}
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid rgba(217, 199, 176, 0.6)' }}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                          style={{
                            borderColor: active ? '#C45116' : '#D9C7B0',
                            backgroundColor: active ? '#C45116' : 'transparent',
                            color: '#F8F4EC',
                          }}
                        >
                          {active && <span className="text-[10px]">✓</span>}
                        </span>
                        <h3
                          className="text-lg sm:text-xl font-bold"
                          style={{
                            color: '#182437',
                            fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif",
                          }}
                        >
                          {pkgName}
                        </h3>
                      </div>
                      <p className="text-[11.5px] text-[#5A6475] ps-7">{summaryTag}</p>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="text-2xl sm:text-3xl font-extrabold" style={{ color: '#182437' }}>
                        {pkg.priceEgp}
                      </span>
                      <span className="text-xs font-bold mx-1" style={{ color: '#168E4E' }}>
                        {st.s4Currency}
                      </span>
                    </div>
                  </div>

                  {expanded && (
                    <ul className="space-y-2.5 text-xs sm:text-[13px] nasj-step-enter" style={{ color: '#2E3A4D' }}>
                      {feats.map((f, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="font-bold shrink-0 mt-0.5" style={{ color: '#C45116' }}>
                            ✓
                          </span>
                          <span className="leading-relaxed">{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E6DCD0]">
                    <button
                      type="button"
                      onClick={(e) => togglePlanDetails(planKey, e)}
                      onKeyDown={(e) => e.stopPropagation()}
                      aria-expanded={expanded}
                      className="nasj-pressable text-[11.5px] font-semibold text-[#5A6475] hover:text-[#182437] cursor-pointer py-1.5 px-3 rounded-full hover:bg-[#F3EDE3] transition"
                    >
                      {expanded ? st.planHideDetails : st.planShowDetails(feats.length)}
                    </button>

                    <span
                      className="nasj-pressable text-[11px] font-bold px-3.5 py-1 rounded-full transition"
                      style={
                        active
                          ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                          : { backgroundColor: '#182437', color: '#F8F4EC' }
                      }
                    >
                      {active ? st.planSelectedLabel : st.planSelectLabel}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Editorial Homepage Footer with WhatsApp Technical Support */}
      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6 mt-2"
        style={{ borderTop: '1px solid rgba(217, 199, 176, 0.7)' }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start">
          <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4">
            <BrandLogo
              size="sm"
              tone="dark"
              title={st.homeBtnLabel}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
            <span aria-hidden="true" className="hidden sm:inline-block w-[1px] h-4 bg-[#D9C7B0]" />
            <p className="text-xs leading-relaxed" style={{ color: '#5A6475' }}>
              {st.startFooterNote}
            </p>
          </div>

          <WhatsAppSupportButton className="shrink-0" />
        </div>
      </footer>

      {/* Single Unified Fixed Bottom Launch Bar (Fixed on BOTH Desktop & Mobile — Zero Duplicates!) */}
      <div
        data-launch-dock="true"
        className="fixed inset-x-0 bottom-0 sm:bottom-4 z-50 px-3 sm:px-0 pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div
          className="pointer-events-auto mx-auto sm:max-w-2xl rounded-t-2xl sm:rounded-full backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shadow-lg"
          style={{
            backgroundColor: 'rgba(255, 253, 249, 0.96)',
            border: '1px solid #D9C7B0',
          }}
        >
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-[#5A6475] truncate">
              {selectedTpl ? selectedTpl.names[studioLang] : st.startNoTplSelectedLabel}
            </p>
            {selectedPkg && selectedPkgName ? (
              <p className="text-xs sm:text-sm font-bold text-[#182437]">
                <bdi>{selectedPkgName}</bdi> ·{' '}
                <span style={{ color: '#182437' }}>
                  {selectedPkg.priceEgp}{' '}
                  <span style={{ color: '#168E4E' }}>{st.s4Currency}</span>
                </span>
              </p>
            ) : (
              <p className="text-xs sm:text-sm font-bold text-[#C45116]">
                {st.startNoPlanSelectedLabel}
              </p>
            )}
          </div>
          <NasjButton
            variant={selectedTpl && selectedPlan ? 'orange' : 'primary'}
            size="md"
            onClick={() => launchWithTemplate(selectedTpl)}
            className="shrink-0 sm:px-7 sm:py-3"
          >
            {!selectedTpl
              ? st.startChooseTplFirstBtn
              : !selectedPlan
                ? st.startChoosePlanFirstBtn
                : st.startCtaPrefix}
          </NasjButton>
        </div>
      </div>
    </div>
  );
}
