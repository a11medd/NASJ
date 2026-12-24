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

const CustomizerPanel = lazy(() =>
  import('./components/CustomizerPanel').then((m) => ({ default: m.CustomizerPanel })),
);
const PhotoEditorModal = lazy(() =>
  import('./components/PhotoEditorModal').then((m) => ({ default: m.PhotoEditorModal })),
);
const RevealCardPreview = lazy(() =>
  import('./components/RevealCardPreview').then((m) => ({ default: m.RevealCardPreview })),
);
import { useMusic } from './hooks/useMusic';
import { useLang } from './i18n';
import { computeGeo, readViewport } from './lib/geometry';
import { useLiveConfig, type PlanTier } from './liveConfig';
import { useStudioLang } from './studioI18n';

const NEXT: Partial<Record<Stage, Stage>> = { opening: 'reveal', reveal: 'done' };
const DURATION: Partial<Record<Stage, number>> = { opening: 4000, reveal: 900 };

type AppView = 'start' | 'studio';
type StudioScreen = 'envelope' | 'reveal_card' | 'inside';

function computePreviewGeo(isGuestView: boolean) {
  const { vw, vh } = readViewport();
  const previewVw = !isGuestView && vw >= 1024 ? Math.max(320, vw - 360) : vw;
  const previewVh = !isGuestView ? Math.max(460, vh - 52) : vh;
  return computeGeo({ vw: previewVw, vh: previewVh });
}

export default function App() {
  const {
    isGuestView,
    isPreviewMode,
    setIsPreviewMode,
    setActiveEdit,
    config,
    undo,
    redo,
    canUndo,
    canRedo,
    photoModalOpen,
    setPhotoModalOpen,
  } = useLiveConfig();
  const { dir } = useLang();
  const { studioDir, st } = useStudioLang();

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

  useEffect(() => {
    const onResize = () => {
      if (stageRef.current === 'sealed' || stageRef.current === 'done') {
        setGeo(computePreviewGeo(isGuestView));
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [isGuestView]);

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
    const lockScroll = isGuestView
      ? hasEnvelope && stage !== 'done'
      : view === 'studio' && hasEnvelope && studioScreen === 'envelope' && stage !== 'done';
    document.documentElement.classList.toggle('is-locked', lockScroll);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isGuestView ? config.theme.bg || '#ffffff' : '#F8F4EC');
    }
    if (stage === 'reveal') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (stage === 'done') {
      setGeo(computePreviewGeo(isGuestView));
      if (!isGuestView && isPreviewMode && studioScreen === 'envelope') {
        setStudioScreen('inside');
      }
    }
  }, [stage, isGuestView, isPreviewMode, view, hasEnvelope, studioScreen, config.theme.primary, config.theme.bg]);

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

  const handleEnterStudio = useCallback(
    (plan: PlanTier) => {
      setView('studio');
      setIsPreviewMode(false);
      setActiveEdit(null);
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

  const handleReturnHome = useCallback(() => {
    setMobileDrawerOpen(false);
    setActiveEdit(null);
    setIsPreviewMode(false);
    setView('start');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setActiveEdit, setIsPreviewMode]);

  // 2. Entry Screen: Choose Template & Package -> Launches Studio + Always-Visible Sidebar
  if (view === 'start') {
    return (
      <div key="view-start" className="nasj-page-enter">
        <StartScreen onStartStudio={handleEnterStudio} />
      </div>
    );
  }

  // 3. Studio View: Always-Visible Customizer Sidebar + Edit-Only 3 Screens + Single Preview Button
  // Fixed overlays (Mobile Dock, Drawer, Inline Editor, Photo Modal) live OUTSIDE any animated wrapper
  // so CSS `transform` animations can NEVER hijack `position: fixed` on mobile Safari/Chrome.
  return (
    <>
      <div key="view-studio" dir="ltr" className="nasj-page-enter min-h-screen w-full lg:grid lg:grid-cols-[360px_1fr] bg-white">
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
              paidVersion={paidVersion}
              onPaymentVerified={() => setPaidVersion((v) => v + 1)}
            />
          </Suspense>
        </div>

        <div className="relative min-h-screen overflow-x-clip flex flex-col">
        <div
          dir={studioDir}
          className="sticky top-0 z-[75] h-[52px] backdrop-blur-md px-2.5 sm:px-3 flex items-center justify-between gap-1.5 sm:gap-2 font-sans"
          style={{ backgroundColor: 'rgba(248, 244, 236, 0.96)', borderBottom: '1px solid #D9C7B0' }}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto min-w-0">
            {/* Always-Visible Home Button (especially clear on mobile) */}
            <button
              type="button"
              onClick={handleReturnHome}
              title={st.homeBtnLabel}
              aria-label={st.homeBtnLabel}
              className="nasj-btn-hover shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition"
              style={{
                backgroundColor: '#FFFDF9',
                color: '#182437',
                border: '1px solid #D9C7B0',
              }}
            >
              <svg className="w-3.5 h-3.5 shrink-0 text-[#C45116]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
              </svg>
              <span>{st.homeBtnLabel}</span>
            </button>

            <span aria-hidden="true" className="w-[1px] h-5 shrink-0" style={{ backgroundColor: '#D9C7B0' }} />

            {hasEnvelope ? (
              (
                [
                  ['envelope', st.tabEnvelope],
                  ['reveal_card', st.tabReveal],
                  ['inside', st.tabInside],
                ] as Array<[StudioScreen, string]>
              ).map(([id, label]) => {
                const isActive = !isPreviewMode && studioScreen === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectStudioScreen(id)}
                    className="nasj-btn-hover rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition"
                    style={
                      isActive
                        ? { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #C45116' }
                        : { backgroundColor: '#FFFDF9', color: '#182437', border: '1px solid #D9C7B0' }
                    }
                  >
                    {label}
                  </button>
                );
              })
            ) : (
              <span
                className="rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap"
                style={{ backgroundColor: '#FFFDF9', color: '#182437', border: '1px solid #D9C7B0' }}
              >
                {st.basicLiveEditLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop Undo & Redo Buttons (Mobile uses the thumb-friendly bottom dock) */}
            <div className="hidden lg:flex items-center gap-1" dir="ltr">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title={st.undoLabel}
                aria-label={st.undoLabel}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 14 4 9l5-5" />
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
                </svg>
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title={st.redoLabel}
                aria-label={st.redoLabel}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 14 5-5-5-5" />
                  <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={togglePreviewMode}
              className="shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer transition whitespace-nowrap hover:brightness-110 shadow-xs"
              style={
                isPreviewMode
                  ? { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #C45116' }
                  : { backgroundColor: '#C45116', color: '#F8F4EC', border: '1px solid #C45116' }
              }
            >
              {isPreviewMode ? st.exitPreviewBtn : st.previewBtn}
            </button>
          </div>
        </div>

        <div key={isPreviewMode ? 'preview' : studioScreen} dir={dir} className="relative flex-1 nasj-screen-enter">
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
                onCloseMobile={() => setMobileDrawerOpen(false)}
                paidVersion={paidVersion}
                onPaymentVerified={() => setPaidVersion((v) => v + 1)}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* Mobile Floating Dock: Undo + Customize Pill + Redo — guaranteed fixed to mobile viewport */}
      <div
        dir="ltr"
        className="lg:hidden fixed left-1/2 -translate-x-1/2 z-[110] flex items-center gap-2 font-sans"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}
      >
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          title={st.undoLabel}
          aria-label={st.undoLabel}
          className="w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shadow-lg cursor-pointer transition duration-150 active:scale-95 disabled:cursor-not-allowed"
          style={{
            backgroundColor: canUndo ? 'rgba(248, 244, 236, 0.96)' : 'rgba(248, 244, 236, 0.72)',
            color: canUndo ? '#182437' : '#8A94A3',
            border: '1px solid #D9C7B0',
          }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>

        <button
          type="button"
          dir={studioDir}
          onClick={() => setMobileDrawerOpen(true)}
          className="flex items-center gap-2 rounded-full backdrop-blur-md px-5 py-2.5 text-xs font-bold whitespace-nowrap shadow-xl cursor-pointer hover:brightness-110 active:scale-[0.97] transition duration-150"
          style={{
            backgroundColor: '#C45116',
            color: '#F8F4EC',
            border: '1px solid #F28C45',
          }}
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span>{st.mobileCustomizeBtn}</span>
        </button>

        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          title={st.redoLabel}
          aria-label={st.redoLabel}
          className="w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shadow-lg cursor-pointer transition duration-150 active:scale-95 disabled:cursor-not-allowed"
          style={{
            backgroundColor: canRedo ? 'rgba(248, 244, 236, 0.96)' : 'rgba(248, 244, 236, 0.72)',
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

      {photoModalOpen && (
        <Suspense fallback={null}>
          <PhotoEditorModal open={photoModalOpen} onClose={() => setPhotoModalOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
