import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { useStudioLang } from '../studioI18n';
import { NasjButton } from './ui/NasjPrimitives';

const GUIDE_HIDE_KEY = 'nasj-studio-guide-hidden-v1';

export function isStudioGuideSuppressed(): boolean {
  try {
    return window.localStorage.getItem(GUIDE_HIDE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setStudioGuideSuppressed(hidden: boolean): void {
  try {
    if (hidden) window.localStorage.setItem(GUIDE_HIDE_KEY, '1');
    else window.localStorage.removeItem(GUIDE_HIDE_KEY);
  } catch {
    /* ignore */
  }
}

interface TourStepDef {
  stepIndex: number; // maps to st.guideSteps[stepIndex]
  selectors: string[]; // ordered fallback selectors (desktop / mobile)
}

const TOUR_DEFS: TourStepDef[] = [
  { stepIndex: 0, selectors: ['[data-tour-step="screens"]'] },
  { stepIndex: 1, selectors: ['.envelope', '[data-tour-step="canvas"]'] },
  { stepIndex: 2, selectors: ['[data-tour-step="sidebar"]', '[data-tour-step="dock"]'] },
  { stepIndex: 3, selectors: ['[data-tour-step="dock"]'] },
  { stepIndex: 4, selectors: ['[data-tour-step="review-btn"]'] },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ResolvedStep {
  stepIndex: number;
  el: HTMLElement;
}

function findVisibleElement(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4) return el;
  }
  return null;
}

interface StudioOnboardingRevealProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Interactive Step-by-Step Spotlight Coachmark Tour:
 * - Highlights one real button/control at a time with a smooth gliding spotlight ring
 * - Shows a compact floating tooltip beside/above/below the active button
 * - Advances smoothly on "التالي" (Next) and dismisses anytime on "تخطي" (Skip) or Escape
 */
export function StudioOnboardingReveal({ open, onClose }: StudioOnboardingRevealProps) {
  const { studioDir, studioLang, st } = useStudioLang();
  const [steps, setSteps] = useState<ResolvedStep[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);

  const resolveSteps = useCallback(() => {
    const seen = new Set<HTMLElement>();
    const found: ResolvedStep[] = [];
    for (const def of TOUR_DEFS) {
      const el = findVisibleElement(def.selectors);
      if (el && !seen.has(el)) {
        seen.add(el);
        found.push({ stepIndex: def.stepIndex, el });
      }
    }
    setSteps(found);
  }, []);

  useEffect(() => {
    if (!open) return;
    setCurrentIdx(0);
    resolveSteps();
    const t1 = window.setTimeout(resolveSteps, 180);
    const t2 = window.setTimeout(resolveSteps, 550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, resolveSteps]);

  const activeStep = steps[currentIdx] || null;

  const measureActive = useCallback(() => {
    if (!open || !activeStep) {
      setRect(null);
      return;
    }
    const r = activeStep.el.getBoundingClientRect();
    // Clamp spotlight height for very tall panels (e.g. sidebar or full canvas) so tooltip stays crystal clear
    const maxH = Math.min(r.height, window.innerHeight * 0.42);
    const clampedTop = r.height > maxH ? Math.max(64, r.top + (r.height - maxH) * 0.25) : r.top;
    setRect({
      top: clampedTop,
      left: r.left,
      width: r.width,
      height: maxH,
    });
  }, [open, activeStep]);

  useLayoutEffect(() => {
    measureActive();
    const raf = window.requestAnimationFrame(measureActive);
    return () => window.cancelAnimationFrame(raf);
  }, [measureActive, studioLang, studioDir]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => measureActive();
    const onKey = (e: KeyboardEvent) => {
      const nextArrow = studioDir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const prevArrow = studioDir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === 'Escape') {
        e.preventDefault();
        setStudioGuideSuppressed(true);
        onClose();
      } else if (e.key === nextArrow || e.key === 'Enter') {
        e.preventDefault();
        if (currentIdx + 1 < steps.length) setCurrentIdx((i) => i + 1);
        else {
          setStudioGuideSuppressed(true);
          onClose();
        }
      } else if (e.key === prevArrow && currentIdx > 0) {
        e.preventDefault();
        setCurrentIdx((i) => i - 1);
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, currentIdx, steps.length, studioDir, measureActive, onClose]);

  if (!open || !activeStep || !rect) return null;

  const stepCopy = st.guideSteps[activeStep.stepIndex] || st.guideSteps[0];
  const isLast = currentIdx >= steps.length - 1;

  const handleSkip = () => {
    setStudioGuideSuppressed(true);
    onClose();
  };

  const handleNext = () => {
    if (isLast) {
      setStudioGuideSuppressed(true);
      onClose();
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  // Smart auto-placement of compact floating tooltip card inside viewport bounds
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const cardW = Math.min(296, vw - 24);
  const estCardH = 166;
  const gap = 14;

  const spaceBelow = vh - (rect.top + rect.height);
  const spaceAbove = rect.top;
  const placeBelow = spaceBelow >= estCardH + gap || spaceBelow >= spaceAbove;

  let tipTop = placeBelow ? rect.top + rect.height + gap : rect.top - estCardH - gap;
  tipTop = Math.max(12, Math.min(vh - estCardH - 12, tipTop));

  const targetCenterX = rect.left + rect.width / 2;
  let tipLeft = targetCenterX - cardW / 2;
  tipLeft = Math.max(12, Math.min(vw - cardW - 12, tipLeft));

  const arrowLeft = Math.max(20, Math.min(cardW - 20, targetCenterX - tipLeft));

  const pad = 6;
  const spotTop = Math.max(4, rect.top - pad);
  const spotLeft = Math.max(4, rect.left - pad);
  const spotW = Math.min(vw - spotLeft - 4, rect.width + pad * 2);
  const spotH = Math.min(vh - spotTop - 4, rect.height + pad * 2);

  return (
    <div
      dir={studioDir}
      className="fixed inset-0 z-[185] font-sans nasj-fade-enter"
      role="dialog"
      aria-modal="true"
      aria-label={stepCopy.title}
    >
      {/* Clickable transparent shield that does NOT block reading */}
      <div className="absolute inset-0" onClick={handleSkip} />

      {/* Gliding Spotlight Cutout Ring around the active button */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed rounded-2xl"
        style={{
          top: spotTop,
          left: spotLeft,
          width: spotW,
          height: spotH,
          boxShadow: '0 0 0 9999px rgba(24, 36, 55, 0.54), 0 0 0 3px #C45116, 0 0 24px rgba(196, 81, 22, 0.45)',
          transition:
            'top 280ms cubic-bezier(0.22, 1, 0.36, 1), left 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), height 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Compact Floating Tooltip Card */}
      <div
        className={`fixed rounded-2xl bg-[#FFFDF9] border border-[#D9C7B0] shadow-2xl p-4 space-y-3 ${
          studioDir === 'rtl' ? 'text-right' : 'text-left'
        }`}
        style={{
          top: tipTop,
          left: tipLeft,
          width: cardW,
          transition:
            'top 280ms cubic-bezier(0.22, 1, 0.36, 1), left 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Directional Pointer Arrow */}
        <span
          aria-hidden="true"
          className="absolute w-3 h-3 rotate-45 bg-[#FFFDF9]"
          style={{
            left: arrowLeft - 6,
            ...(placeBelow
              ? { top: -6, borderTop: '1px solid #D9C7B0', borderLeft: '1px solid #D9C7B0' }
              : { bottom: -6, borderBottom: '1px solid #D9C7B0', borderRight: '1px solid #D9C7B0' }),
          }}
        />

        {/* Step Counter & Progress Dots */}
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: 'rgba(196, 81, 22, 0.12)', color: '#C45116' }}
          >
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#C45116]" />
            {currentIdx + 1} / {steps.length}
          </span>

          <div className="flex items-center gap-1" aria-hidden="true">
            {steps.map((s, idx) => (
              <span
                key={s.stepIndex}
                className="h-1.5 rounded-full transition-all duration-200"
                style={{
                  width: idx === currentIdx ? 16 : 6,
                  backgroundColor: idx === currentIdx ? '#C45116' : '#D9C7B0',
                }}
              />
            ))}
          </div>
        </div>

        {/* Concise Message */}
        <div className="space-y-1">
          <h3 className="text-[13.5px] font-bold text-[#182437] leading-snug">{stepCopy.title}</h3>
          <p className="text-[11.5px] text-[#5A6475] leading-relaxed">{stepCopy.desc}</p>
        </div>

        {/* Skip + Next / Start Editing Actions */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6DCD0]">
          <button
            type="button"
            onClick={handleSkip}
            className="nasj-pressable text-xs font-semibold text-[#5A6475] hover:text-[#182437] px-2.5 py-1.5 rounded-full hover:bg-[#F3EDE3] cursor-pointer transition"
          >
            {st.guideSkipBtn}
          </button>

          <NasjButton
            variant={isLast ? 'orange' : 'primary'}
            size="sm"
            onClick={handleNext}
            className="px-4"
          >
            {isLast ? st.guideStartBtn : st.guideNextBtn}
          </NasjButton>
        </div>
      </div>
    </div>
  );
}
