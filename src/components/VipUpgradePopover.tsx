import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useStudioLang } from '../studioI18n';
import { NasjButton } from './ui/NasjPrimitives';

/** Crisp editorial Crown SVG emblem for VIP-exclusive features */
export function CrownIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3.2 17.6 2 8.2a1 1 0 0 1 1.62-.9l4.26 3.35 3.33-5.3a1 1 0 0 1 1.58 0l3.33 5.3 4.26-3.35a1 1 0 0 1 1.62.9l-1.2 9.4a2 2 0 0 1-1.98 1.75H5.18a2 2 0 0 1-1.98-1.75Z" />
      <rect x="4.5" y="20.2" width="15" height="1.8" rx="0.9" />
    </svg>
  );
}

interface VipPromptState {
  featureTitle: string;
  rect: { top: number; left: number; width: number; height: number };
  onUpgrade: () => void;
}

interface VipPromptContextValue {
  openVipPrompt: (
    e: MouseEvent<HTMLElement>,
    featureTitle: string,
    onUpgrade: () => void,
  ) => void;
  closeVipPrompt: () => void;
}

const VipPromptContext = createContext<VipPromptContextValue | null>(null);

export function useVipPrompt() {
  const ctx = useContext(VipPromptContext);
  if (!ctx) {
    throw new Error('useVipPrompt must be used inside <VipPromptProvider>');
  }
  return ctx;
}

/**
 * Provides a Spotlight-Style Floating VIP Upgrade Tooltip (matching the Studio Onboarding Coachmark):
 * Clicking any Crown-badged Basic-plan feature highlights that control and displays a compact
 * floating message explaining how to upgrade to VIP while preserving all edits.
 */
export function VipPromptProvider({ children }: { children: ReactNode }) {
  const { studioDir, st } = useStudioLang();
  const [prompt, setPrompt] = useState<VipPromptState | null>(null);

  const closeVipPrompt = useCallback(() => setPrompt(null), []);

  const openVipPrompt = useCallback(
    (e: MouseEvent<HTMLElement>, featureTitle: string, onUpgrade: () => void) => {
      e.preventDefault();
      e.stopPropagation();
      const r = e.currentTarget.getBoundingClientRect();
      setPrompt({
        featureTitle,
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
        onUpgrade,
      });
    },
    [],
  );

  useEffect(() => {
    if (!prompt) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') closeVipPrompt();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prompt, closeVipPrompt]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  let tipTop = 80;
  let tipLeft = 20;
  let arrowLeft = 40;
  let placeBelow = true;
  let spotTop = 0;
  let spotLeft = 0;
  let spotW = 0;
  let spotH = 0;
  const cardW = Math.min(304, vw - 24);

  if (prompt) {
    const { rect } = prompt;
    const estCardH = 192;
    const gap = 14;
    const spaceBelow = vh - (rect.top + rect.height);
    const spaceAbove = rect.top;
    placeBelow = spaceBelow >= estCardH + gap || spaceBelow >= spaceAbove;

    tipTop = placeBelow ? rect.top + rect.height + gap : rect.top - estCardH - gap;
    tipTop = Math.max(12, Math.min(vh - estCardH - 12, tipTop));

    const centerX = rect.left + rect.width / 2;
    tipLeft = Math.max(12, Math.min(vw - cardW - 12, centerX - cardW / 2));
    arrowLeft = Math.max(20, Math.min(cardW - 20, centerX - tipLeft));

    const pad = 5;
    spotTop = Math.max(4, rect.top - pad);
    spotLeft = Math.max(4, rect.left - pad);
    spotW = Math.min(vw - spotLeft - 4, rect.width + pad * 2);
    spotH = Math.min(vh - spotTop - 4, rect.height + pad * 2);
  }

  return (
    <VipPromptContext.Provider value={{ openVipPrompt, closeVipPrompt }}>
      {children}

      {prompt && (
        <div
          dir={studioDir}
          className="fixed inset-0 z-[190] font-sans nasj-fade-enter"
          role="dialog"
          aria-modal="true"
          aria-label={prompt.featureTitle}
        >
          <div className="absolute inset-0" onClick={closeVipPrompt} />

          {/* Spotlight Ring Highlighting the Clicked Crown Feature */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed rounded-2xl"
            style={{
              top: spotTop,
              left: spotLeft,
              width: spotW,
              height: spotH,
              boxShadow:
                '0 0 0 9999px rgba(24, 36, 55, 0.5), 0 0 0 2.5px #C45116, 0 0 22px rgba(196, 81, 22, 0.42)',
            }}
          />

          {/* Compact Spotlight-Style VIP Upgrade Tooltip Card */}
          <div
            className={`fixed rounded-2xl bg-[#FFFDF9] border border-[#D9C7B0] shadow-2xl p-4 space-y-3 nasj-screen-enter ${
              studioDir === 'rtl' ? 'text-right' : 'text-left'
            }`}
            style={{ top: tipTop, left: tipLeft, width: cardW }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Pointer Arrow */}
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

            {/* VIP Crown Pill + Close */}
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                style={{ backgroundColor: 'rgba(196, 81, 22, 0.13)', color: '#C45116' }}
              >
                <CrownIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{st.lockedVipBadge}</span>
              </span>

              <button
                type="button"
                onClick={closeVipPrompt}
                aria-label={st.closePreviewBtn}
                className="nasj-pressable w-6 h-6 rounded-full bg-[#F8F4EC] text-[#5A6475] hover:text-[#182437] border border-[#DFD3C3] text-xs font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Feature Name + Clear Upgrade Message */}
            <div className="space-y-1">
              <h3 className="text-[13.5px] font-bold text-[#182437] leading-snug">
                {prompt.featureTitle}
              </h3>
              <p className="text-xs text-[#455064] leading-relaxed">
                {st.vipRevealMessage}
              </p>
              <p className="text-[10.5px] text-[#5A6475]">{st.lockedPreserveHint}</p>
            </div>

            {/* Upgrade CTA */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6DCD0]">
              <button
                type="button"
                onClick={closeVipPrompt}
                className="nasj-pressable text-xs font-semibold text-[#5A6475] hover:text-[#182437] px-2.5 py-1.5 rounded-full hover:bg-[#F3EDE3] cursor-pointer transition"
              >
                {st.closePreviewBtn}
              </button>

              <NasjButton
                variant="orange"
                size="sm"
                onClick={() => {
                  const fn = prompt.onUpgrade;
                  closeVipPrompt();
                  fn();
                }}
                className="px-4"
              >
                <CrownIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{st.lockedUpgradeBtn}</span>
              </NasjButton>
            </div>
          </div>
        </div>
      )}
    </VipPromptContext.Provider>
  );
}
