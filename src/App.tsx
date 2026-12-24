import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { InlineEditorPopover } from './components/Editable';
import { EnvelopeScene, preloadEnvelopeAssets, type Stage } from './components/Envelope';
import { InvitationCard } from './components/InvitationCard';
import {
  Backdrop,
  Countdown,
  CustomSections,
  Footer,
  Gratitude,
  Guidelines,
  LangToggle,
  MusicToggle,
  SaveTheDate,
  Schedule,
  Venue,
} from './components/Sections';
import { StartScreen } from './components/StartScreen';
import { isStudioGuideSuppressed, StudioOnboardingReveal } from './components/StudioOnboardingReveal';
import { CrownIcon, useVipPrompt, VipPromptProvider } from './components/VipUpgradePopover';

const CustomizerPanel = lazy(() =>
  import('./components/CustomizerPanel').then((m) => ({ default: m.CustomizerPanel })),
);
const OrderReviewPage = lazy(() =>
  import('./components/OrderReviewPage').then((m) => ({ default: m.OrderReviewPage })),
);
const PhotoEditorModal = lazy(() =>
  import('./components/PhotoEditorModal').then((m) => ({ default: m.PhotoEditorModal })),
);
const RevealCardPreview = lazy(() =>
  import('./components/RevealCardPreview').then((m) => ({ default: m.RevealCardPreview })),
);
import { SlidingPillGroup } from './components/ui/NasjPrimitives';
import { useMusic } from './hooks/useMusic';
import { useLang } from './i18n';
import { computeGeo, readViewport } from './lib/geometry';
import { applyPlanTransition } from './lib/planTransition';
import { useLiveConfig, type PlanTier } from './liveConfig';
import { useStudioLang } from './studioI18n';

const NEXT: Partial<Record<Stage, Stage>> = { opening: 'reveal', reveal: 'done' };
const DURATION: Partial<Record<Stage, number>> = { opening: 4000, reveal: 900 };

type AppView = 'start' | 'home_preview' | 'studio' | 'review';
type StudioScreen = 'envelope' | 'reveal_card' | 'inside';

function computePreviewGeo(fullViewport: boolean) {
  const { vw, vh } = readViewport();
  const previewVw = !fullViewport && vw >= 1024 ? Math.max(320, vw - 380) : vw;
  const reservedChrome = fullViewport ? 0 : vw < 1024 && vh <= 560 ? 120 : 52;
  const previewVh = Math.max(220, vh - reservedChrome);
  return computeGeo({ vw: previewVw, vh: previewVh });
}

export default function App() {
  return (
    <VipPromptProvider>
      <AppShell />
    </VipPromptProvider>
  );
}

function AppShell() {
  const { openVipPrompt } = useVipPrompt();
  const {
    isGuestView,
    isPreviewMode,
    setIsPreviewMode,
    setActiveEdit,
    config,
    setConfig,
    undo,
    redo,
    canUndo,
    canRedo,
    photoModalOpen,
    setPhotoModalOpen,
  } = useLiveConfig();
  const { dir, activeLanguage, t } = useLang();
  const { studioLang, studioDir, st } = useStudioLang();

  const isDirectOpen =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('open') === 'true';
  const hasEnvelope = config.plan === 'vip';
  const hasMusic = config.plan === 'vip';

  const [view, setView] = useState<AppView>(() => (isGuestView || isDirectOpen ? 'studio' : 'start'));
  const [studioScreen, setStudioScreen] = useState<StudioScreen>(() => (hasEnvelope && !isDirectOpen ? 'envelope' : 'inside'));
  const [stage, setStage] = useState<Stage>(() => (isDirectOpen || !hasEnvelope ? 'done' : 'sealed'));
  const [ready, setReady] = useState(() => isDirectOpen || !hasEnvelope);
  const [geo, setGeo] = useState(() => computePreviewGeo(isGuestView));
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [paidVersion, setPaidVersion] = useState(0);
  const [onLightSurface, setOnLightSurface] = useState(false);

  const music = useMusic();
  const stageRef = useRef(stage);
  stageRef.current = stage;

  // Keep music engine synced ONLY for VIP; Basic Plan strictly silences music
  useEffect(() => {
    if (!hasMusic) {
      music.stop();
      return;
    }
    music.setSource(config.music.url || '');
  }, [hasMusic, config.music.url, music]);

  // Close mobile customizer drawer on Escape key
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen]);

  // Global Keyboard Shortcuts for Undo (Ctrl/Cmd+Z) & Redo (Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z)
  useEffect(() => {
    if (isGuestView || view !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;

      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isGuestView, view, undo, redo]);

  // Adaptive frosted-glass floating Language & Music controls based on scroll position
  useEffect(() => {
    const checkSurface = () => {
      const heroThreshold = Math.max(260, window.innerHeight * 0.68);
      setOnLightSurface(window.scrollY > heroThreshold);
    };
    checkSurface();
    window.addEventListener('scroll', checkSurface, { passive: true });
    window.addEventListener('resize', checkSurface, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkSurface);
      window.removeEventListener('resize', checkSurface);
    };
  }, []);

  useEffect(() => {
    if (hasEnvelope) preloadEnvelopeAssets();
    let alive = true;
    const reveal = () => {
      if (alive) setReady(true);
    };
    const timer = window.setTimeout(reveal, 90);
    document.fonts?.ready.then(reveal).catch(reveal);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [hasEnvelope]);

  const isFullViewportPreview = isGuestView || view === 'home_preview';

  useEffect(() => {
    const onResize = () => {
      if (stageRef.current === 'sealed' || stageRef.current === 'done') {
        setGeo(computePreviewGeo(isFullViewportPreview));
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [isFullViewportPreview]);

  useEffect(() => {
    const next = NEXT[stage];
    if (!next) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ms = reduced ? 180 : (DURATION[stage] ?? 1000);
    const timer = window.setTimeout(() => setStage(next), ms);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Enforce Basic Plan rules: no envelope, no music
  useEffect(() => {
    if (!hasEnvelope) {
      setStudioScreen('inside');
      setStage('done');
      music.stop();
    }
  }, [hasEnvelope, music]);

  useEffect(() => {
    const lockScroll = isGuestView || view === 'home_preview'
      ? hasEnvelope && stage !== 'done'
      : view === 'studio' && hasEnvelope && studioScreen === 'envelope' && stage !== 'done';
    document.documentElement.classList.toggle('is-locked', lockScroll);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isGuestView ? config.theme.bg || '#ffffff' : '#F8F4EC');
    }
    if (stage === 'reveal') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (stage === 'done') {
      setGeo(computePreviewGeo(isFullViewportPreview));
      if (!isGuestView && view === 'studio' && isPreviewMode && studioScreen === 'envelope') {
        setStudioScreen('inside');
      }
    }
  }, [stage, isGuestView, isFullViewportPreview, isPreviewMode, view, hasEnvelope, studioScreen, config.theme.primary, config.theme.bg]);

  const openEnvelope = useCallback(() => {
    if (stageRef.current === 'opening') {
      setStage('reveal');
      return;
    }
    if (stageRef.current !== 'sealed') return;
    if (hasMusic && config.music.enabled) music.start();
    setStage('opening');
    try {
      navigator.vibrate?.(14);
    } catch {
      /* optional */
    }
  }, [music, hasMusic, config.music.enabled]);

  const selectStudioScreen = useCallback(
    (screen: StudioScreen) => {
      setActiveEdit(null);
      setIsPreviewMode(false);
      setStudioScreen(screen);
      if (screen === 'envelope') {
        setGeo(computePreviewGeo(isGuestView));
        setStage('sealed');
        setReady(true);
        window.scrollTo(0, 0);
      } else {
        setStage('done');
      }
    },
    [isGuestView, setActiveEdit, setIsPreviewMode],
  );

  const togglePreviewMode = useCallback(() => {
    setActiveEdit(null);
    if (isPreviewMode) {
      setIsPreviewMode(false);
      setStudioScreen('inside');
      setStage('done');
      return;
    }
    setIsPreviewMode(true);
    if (hasEnvelope) {
      setStudioScreen('envelope');
      setGeo(computePreviewGeo(isGuestView));
      setStage('sealed');
      setReady(true);
      window.scrollTo(0, 0);
    } else {
      setStudioScreen('inside');
      setStage('done');
      window.scrollTo(0, 0);
    }
  }, [isPreviewMode, hasEnvelope, isGuestView, setActiveEdit, setIsPreviewMode]);

  const handlePreviewFromHome = useCallback(
    (plan: PlanTier) => {
      setView('home_preview');
      setIsPreviewMode(true);
      setActiveEdit(null);
      window.scrollTo(0, 0);
      if (plan === 'vip') {
        setStudioScreen('envelope');
        setGeo(computePreviewGeo(true));
        setStage('sealed');
        setReady(true);
      } else {
        music.stop();
        setStudioScreen('inside');
        setStage('done');
        setReady(true);
      }
    },
    [music, setActiveEdit, setIsPreviewMode],
  );

  const handleEnterStudio = useCallback(
    (plan: PlanTier) => {
      setView('studio');
      setIsPreviewMode(false);
      setActiveEdit(null);
      if (!isStudioGuideSuppressed()) {
        setOnboardingOpen(true);
      }
      window.scrollTo(0, 0);
      if (plan === 'vip') {
        setStudioScreen('envelope');
        setGeo(computePreviewGeo(false));
        setStage('sealed');
        setReady(true);
      } else {
        music.stop();
        setStudioScreen('inside');
        setStage('done');
        setReady(true);
      }
    },
    [music, setActiveEdit, setIsPreviewMode],
  );

  // Keep browser tab title & <html lang/dir> brand-accurate across StartScreen, Studio & Review
  useEffect(() => {
    if (isGuestView) return;
    const html = document.documentElement;
    if (view === 'start') {
      html.lang = studioLang;
      html.dir = studioDir;
      document.title = studioLang === 'ar' ? 'نَسج. NASJ — صمّم لحظتك' : 'NASJ — Craft Your Moment';
      return;
    }
    html.lang = activeLanguage.code;
    html.dir = activeLanguage.dir;
    if (view === 'review') {
      document.title = studioLang === 'ar' ? 'مراجعة الطلب والدفع · نَسج. NASJ' : 'Order Review & Checkout · NASJ';
    } else {
      document.title = `${t.docTitle} · نَسج. NASJ`;
    }
  }, [isGuestView, view, studioLang, studioDir, activeLanguage.code, activeLanguage.dir, t.docTitle]);

  const handleReturnHome = useCallback(() => {
    music.stop();
    setMobileDrawerOpen(false);
    setActiveEdit(null);
    setIsPreviewMode(false);
    setView('start');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [music, setActiveEdit, setIsPreviewMode]);

  const handleGoToReview = useCallback(() => {
    music.stop();
    setMobileDrawerOpen(false);
    setActiveEdit(null);
    setIsPreviewMode(false);
    setView('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [music, setActiveEdit, setIsPreviewMode]);

  const handleDockModeChange = useCallback(
    (mode: 'preview' | 'edit') => {
      setActiveEdit(null);
      if (mode === 'preview') {
        setMobileDrawerOpen(false);
        if (!isPreviewMode) {
          togglePreviewMode();
        }
      } else {
        if (isPreviewMode) {
          setIsPreviewMode(false);
          setStudioScreen(hasEnvelope ? 'envelope' : 'inside');
          setStage(hasEnvelope ? 'sealed' : 'done');
        }
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setMobileDrawerOpen(true);
        }
      }
    },
    [hasEnvelope, isPreviewMode, setActiveEdit, setIsPreviewMode, togglePreviewMode],
  );

  const pageVisible = !hasEnvelope || stage === 'reveal' || stage === 'done';
  const surfaceClass = onLightSurface ? ' is-on-light' : '';

  // 1. Pure guest experience when opened via `#invite=...` share link
  if (isGuestView) {
    return (
      <>
        <Backdrop />
        <main className={`page${pageVisible ? ' is-visible' : ''}`} aria-hidden={!pageVisible} inert={!pageVisible}>
          <div className="hero-page-wrapper">
            <InvitationCard />
          </div>
          <Countdown />
          <SaveTheDate />
          <Schedule />
          <Venue />
          <Guidelines />
          <CustomSections />
          <Gratitude />
          <Footer />
        </main>
        {hasEnvelope && stage !== 'done' && <EnvelopeScene stage={stage} geo={geo} ready={ready} onOpen={openEnvelope} />}
        <div className={`top-controls${pageVisible ? ' is-visible' : ''}${surfaceClass}`}>
          {hasMusic && <MusicToggle status={music.status} visible={pageVisible} onToggle={music.toggle} />}
          <LangToggle visible={pageVisible} />
        </div>
      </>
    );
  }

  // 2. Entry Screen: Choose Template & Package -> Launches Studio OR Full Live Preview
  if (view === 'start') {
    return (
      <div key="view-start" className="nasj-page-enter">
        <StartScreen
          onStartStudio={handleEnterStudio}
          onPreviewTemplate={handlePreviewFromHome}
        />
      </div>
    );
  }

  // 2a. Full Interactive Live Template Preview Launched From Homepage ("معاينة" Button)
  if (view === 'home_preview') {
    return (
      <div key="view-home-preview" className="nasj-page-enter min-h-screen relative">
        <div
          dir={studioDir}
          className="fixed top-3.5 left-3.5 z-[115] flex items-center gap-2 font-sans"
        >
          <button
            type="button"
            onClick={handleReturnHome}
            className="nasj-btn-hover nasj-pressable inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold shadow-lg backdrop-blur-md cursor-pointer"
            style={{
              backgroundColor: 'rgba(255, 253, 249, 0.94)',
              color: '#182437',
              border: '1px solid #D9C7B0',
            }}
          >
            <span>{st.homePreviewBackBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => handleEnterStudio(config.plan)}
            className="nasj-btn-orange nasj-pressable inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-lg cursor-pointer"
            style={{
              backgroundColor: '#C45116',
              color: '#F8F4EC',
              border: '1px solid #C45116',
            }}
          >
            <span>{st.homePreviewEditBtn}</span>
          </button>
        </div>

        <div dir={dir}>
          <Backdrop />
          <main className={`page${pageVisible ? ' is-visible' : ''}`} aria-hidden={!pageVisible} inert={!pageVisible}>
            <div className="hero-page-wrapper">
              <InvitationCard />
            </div>
            <Countdown />
            <SaveTheDate />
            <Schedule />
            <Venue />
            <Guidelines />
            <CustomSections />
            <Gratitude />
            <Footer />
          </main>
          {hasEnvelope && stage !== 'done' && (
            <EnvelopeScene stage={stage} geo={geo} ready={ready} onOpen={openEnvelope} />
          )}
          <div className={`top-controls${pageVisible ? ' is-visible' : ''}${surfaceClass}`}>
            {hasMusic && <MusicToggle status={music.status} visible={pageVisible} onToggle={music.toggle} />}
            <LangToggle visible={pageVisible} />
          </div>
        </div>
      </div>
    );
  }

  // 2b. Dedicated Full-Page Order Review & Checkout Page (separate from Studio editor!)
  if (view === 'review') {
    return (
      <div key="view-review" className="nasj-page-enter">
        <Suspense fallback={<div className="min-h-screen bg-[#F8F4EC]" />}>
          <OrderReviewPage
            onBackToStudio={() => {
              setIsPreviewMode(false);
              setView('studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToHome={handleReturnHome}
            onPlanChange={(plan) => {
              if (plan === 'basic') {
                music.stop();
                setStudioScreen('inside');
                setStage('done');
              }
            }}
            paidVersion={paidVersion}
            onPaymentVerified={() => setPaidVersion((v) => v + 1)}
          />
        </Suspense>
      </div>
    );
  }

  const activeDockMode: 'preview' | 'edit' = isPreviewMode ? 'preview' : 'edit';

  // 3. Studio View: Always-Visible Customizer Sidebar + Sliding Screen Tabs + Unified Bottom Preview/Edit Dock
  return (
    <>
      <div key="view-studio" dir="ltr" className="nasj-page-enter min-h-screen w-full lg:grid lg:grid-cols-[380px_1fr] bg-white">
        <div className="hidden lg:block lg:sticky lg:top-0 lg:h-screen z-[80]">
          <Suspense fallback={<div className="h-full bg-[#F8F4EC] border-r border-[#D9C7B0]" />}>
            <CustomizerPanel
              onPreviewMusic={(url) => {
                if (hasMusic) music.setSource(url, true);
              }}
              onBackToStart={handleReturnHome}
              onPlanChange={(plan) => {
                if (plan === 'basic') {
                  music.stop();
                  setStudioScreen('inside');
                  setStage('done');
                }
              }}
              onGoToReview={handleGoToReview}
            />
          </Suspense>
        </div>

        <div className="relative min-h-screen overflow-x-clip flex flex-col">
          {/* Clean Top Bar: Home Button + Sliding Screen Tabs (Duplicate Top Preview & Undo/Redo Removed!) */}
          <div
            dir={studioDir}
            className="sticky top-0 z-[75] h-[54px] backdrop-blur-md px-3 flex items-center justify-between gap-2 font-sans"
            style={{ backgroundColor: 'rgba(248, 244, 236, 0.96)', borderBottom: '1px solid #DFD3C3' }}
          >
            <div className="flex items-center gap-2 overflow-x-auto min-w-0">
              <button
                type="button"
                onClick={handleReturnHome}
                title={st.homeBtnLabel}
                aria-label={st.homeBtnLabel}
                className="nasj-btn-hover nasj-pressable shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition"
                style={{
                  backgroundColor: '#FFFDF9',
                  color: '#182437',
                  border: '1px solid #D9C7B0',
                }}
              >
                <svg className="w-3.5 h-3.5 shrink-0 text-[#C45116]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 10.5 12 3l9 7.5" />
                  <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
                </svg>
                <span>{st.homeBtnLabel}</span>
              </button>

              <span aria-hidden="true" className="w-[1px] h-5 shrink-0" style={{ backgroundColor: '#DFD3C3' }} />

              {hasEnvelope ? (
                <div data-tour-step="screens" className="shrink-0">
                  <SlidingPillGroup<StudioScreen>
                    value={studioScreen}
                    onChange={selectStudioScreen}
                    items={[
                      { id: 'envelope', label: st.tabEnvelope },
                      { id: 'reveal_card', label: st.tabReveal },
                      { id: 'inside', label: st.tabInside },
                    ]}
                  />
                </div>
              ) : (
                <div data-tour-step="screens" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) =>
                      openVipPrompt(e, st.lockedEnvelopeTitle, () => {
                        setConfig((prev) => applyPlanTransition(prev, 'vip'));
                        setStudioScreen('envelope');
                        setStage('sealed');
                      })
                    }
                    title={st.lockedEnvelopeTitle}
                    className="nasj-btn-navy nasj-pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                    style={{ backgroundColor: '#182437', color: '#F8F4EC' }}
                  >
                    <CrownIcon className="w-3.5 h-3.5 text-[#F28C45] shrink-0" />
                    <span>{st.tabEnvelope}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) =>
                      openVipPrompt(e, st.lockedEnvelopeTitle, () => {
                        setConfig((prev) => applyPlanTransition(prev, 'vip'));
                        setStudioScreen('reveal_card');
                        setStage('done');
                      })
                    }
                    title={st.lockedEnvelopeTitle}
                    className="nasj-btn-navy nasj-pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                    style={{ backgroundColor: '#182437', color: '#F8F4EC' }}
                  >
                    <CrownIcon className="w-3.5 h-3.5 text-[#F28C45] shrink-0" />
                    <span>{st.tabReveal}</span>
                  </button>
                  <span
                    className="rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                    style={{ backgroundColor: '#C45116', color: '#F8F4EC' }}
                  >
                    {st.tabInside}
                  </span>
                </div>
              )}
            </div>

            {/* Quiet Help Button to Reopen Guided Editing Steps Anytime (Mobile Review Button Removed) */}
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              title={st.guideOpenBtn}
              aria-label={st.guideOpenBtn}
              className="nasj-btn-hover nasj-pressable shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: '#FFFDF9',
                color: '#182437',
                border: '1px solid #D9C7B0',
              }}
            >
              ?
            </button>
          </div>

        <div
          key={isPreviewMode ? 'preview' : studioScreen}
          dir={dir}
          data-tour-step="canvas"
          className="relative flex-1 nasj-screen-enter"
        >
          {hasEnvelope && !isPreviewMode && studioScreen === 'reveal_card' ? (
            <Suspense fallback={<div className="min-h-[calc(100vh-52px)] bg-white" />}>
              <RevealCardPreview />
            </Suspense>
          ) : (
            <>
              <Backdrop />
              <main className={`page${pageVisible ? ' is-visible' : ''}`} aria-hidden={!pageVisible} inert={!pageVisible}>
                <div className="hero-page-wrapper">
                  <InvitationCard />
                </div>
                <Countdown />
                <SaveTheDate />
                <Schedule />
                <Venue />
                <Guidelines />
                <CustomSections />
                <Gratitude />
                <Footer />
              </main>

              {hasEnvelope && stage !== 'done' && (
                <EnvelopeScene
                  stage={stage}
                  geo={geo}
                  ready={ready}
                  studioMode
                  editMode={!isPreviewMode}
                  onOpen={openEnvelope}
                />
              )}

              <div className={`top-controls top-controls--studio${pageVisible ? ' is-visible' : ''}${surfaceClass}`}>
                {hasMusic && <MusicToggle status={music.status} visible={pageVisible} onToggle={music.toggle} />}
                <LangToggle visible={pageVisible} />
              </div>
            </>
          )}
        </div>
      </div>

      </div>

      {/* Mobile Drawer — outside animated wrapper so `position: fixed` stays anchored to viewport */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-xs lg:hidden flex nasj-fade-enter"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-[min(92vw,360px)] h-full bg-white shadow-2xl relative nasj-drawer-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <Suspense fallback={<div className="h-full bg-[#F8F4EC]" />}>
              <CustomizerPanel
                onPreviewMusic={(url) => {
                  if (hasMusic) music.setSource(url, true);
                }}
                onBackToStart={handleReturnHome}
                onPlanChange={(plan) => {
                  if (plan === 'basic') {
                    music.stop();
                    setStudioScreen('inside');
                    setStage('done');
                  }
                }}
                onGoToReview={handleGoToReview}
                onCloseMobile={() => setMobileDrawerOpen(false)}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* Unified Floating Bottom Dock (Desktop & Mobile): Undo + Gliding [Preview | Customize] + Redo */}
      <div
        dir="ltr"
        data-tour-step="dock"
        className="fixed left-1/2 lg:left-[calc(380px+(100%-380px)/2)] -translate-x-1/2 z-[110] flex items-center gap-1.5 font-sans"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
      >
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          title={st.undoLabel}
          aria-label={st.undoLabel}
          className="nasj-pressable w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shadow-lg cursor-pointer transition disabled:cursor-not-allowed"
          style={{
            backgroundColor: canUndo ? 'rgba(255, 253, 249, 0.96)' : 'rgba(248, 244, 236, 0.72)',
            color: canUndo ? '#182437' : '#8A94A3',
            border: '1px solid #D9C7B0',
          }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>

        <div dir={studioDir} className="shadow-xl rounded-full">
          <SlidingPillGroup<'preview' | 'edit'>
            tone="dark"
            size="md"
            value={activeDockMode}
            onChange={handleDockModeChange}
            items={[
              { id: 'preview', label: st.mobileViewPreview },
              {
                id: 'edit',
                label: st.mobileViewEdit,
                icon: (
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                ),
              },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          title={st.redoLabel}
          aria-label={st.redoLabel}
          className="nasj-pressable w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shadow-lg cursor-pointer transition disabled:cursor-not-allowed"
          style={{
            backgroundColor: canRedo ? 'rgba(255, 253, 249, 0.96)' : 'rgba(248, 244, 236, 0.72)',
            color: canRedo ? '#182437' : '#8A94A3',
            border: '1px solid #D9C7B0',
          }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 14 5-5-5-5" />
            <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
          </svg>
        </button>
      </div>

      <InlineEditorPopover />

      <StudioOnboardingReveal open={onboardingOpen} onClose={() => setOnboardingOpen(false)} />

      {photoModalOpen && (
        <Suspense fallback={null}>
          <PhotoEditorModal open={photoModalOpen} onClose={() => setPhotoModalOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
