import { useEffect, useRef, useState } from 'react';
import { hexToHsv, hsvToHex } from '../lib/colorTheme';
import { useStudioLang } from '../studioI18n';

export interface SwatchItem {
  hex: string;
  label?: string;
}

interface ProColorPickerProps {
  value: string;
  /** Committed color update (called on pointerup, swatch click, or valid hex input). */
  onChange: (hex: string) => void;
  /** Optional zero-lag live preview callback called via DOM during dragging (no React re-render!). */
  onPreview?: (hex: string) => void;
  swatches: SwatchItem[];
  addLabel?: string;
  compact?: boolean;
}

/**
 * Ultra-smooth, zero-lag Canva / Photoshop-style color palette:
 * - Zero React re-renders during pointer dragging (updates thumb, hue bar, chip,
 *   hex input, and live CSS variables directly via DOM refs at 60–120fps).
 * - Commits cleanly to React state once on pointer release (`onChange`).
 */
export function ProColorPicker({
  value,
  onChange,
  onPreview,
  swatches,
  addLabel = 'Add custom color',
  compact = false,
}: ProColorPickerProps) {
  const [open, setOpen] = useState(false);
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';

  const hsvRef = useRef(hexToHsv(value || '#2D3A2E'));
  const latestHexRef = useRef((value || '#2D3A2E').toUpperCase());
  const draggingRef = useRef(false);

  const svBoxRef = useRef<HTMLDivElement>(null);
  const svThumbRef = useRef<HTMLSpanElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);
  const hueThumbRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  const hexInputRef = useRef<HTMLInputElement>(null);

  const syncDomVisuals = (h: number, s: number, v: number, hex: string) => {
    const hueHex = hsvToHex(h, 1, 1);
    if (svBoxRef.current) svBoxRef.current.style.backgroundColor = hueHex;
    if (svThumbRef.current) {
      svThumbRef.current.style.left = `${s * 100}%`;
      svThumbRef.current.style.top = `${(1 - v) * 100}%`;
      svThumbRef.current.style.backgroundColor = hex;
    }
    if (hueThumbRef.current) {
      hueThumbRef.current.style.left = `${(h / 360) * 100}%`;
    }
    if (chipRef.current) chipRef.current.style.backgroundColor = hex;
    if (hexInputRef.current && document.activeElement !== hexInputRef.current) {
      hexInputRef.current.value = hex.toUpperCase();
    }
  };

  // Sync external prop changes when not actively dragging
  useEffect(() => {
    if (draggingRef.current || !value) return;
    const nextHsv = hexToHsv(value);
    hsvRef.current = nextHsv;
    latestHexRef.current = value.toUpperCase();
    syncDomVisuals(nextHsv.h, nextHsv.s, nextHsv.v, value);
  }, [value, open]);

  // Close color spectrum panel on Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const applyFromSv = (clientX: number, clientY: number) => {
    const el = svBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    const h = hsvRef.current.h;
    hsvRef.current = { h, s, v };
    const hex = hsvToHex(h, s, v);
    latestHexRef.current = hex;
    syncDomVisuals(h, s, v, hex);
    if (onPreview) onPreview(hex);
    else onChange(hex);
  };

  const applyFromHue = (clientX: number) => {
    const el = hueBarRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const h = Math.max(0, Math.min(359.9, ((clientX - rect.left) / rect.width) * 360));
    const { s, v } = hsvRef.current;
    hsvRef.current = { h, s, v };
    const hex = hsvToHex(h, s, v);
    latestHexRef.current = hex;
    syncDomVisuals(h, s, v, hex);
    if (onPreview) onPreview(hex);
    else onChange(hex);
  };

  const commitDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    onChange(latestHexRef.current);
  };

  const swatchSize = compact ? 'w-6 h-6' : 'w-7 h-7';
  const initHsv = hsvRef.current;
  const initHex = latestHexRef.current;

  return (
    <div className="space-y-2" dir="ltr">
      {/* Row of Swatches + Canva/Photoshop Rainbow "+" Button */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          title={addLabel}
          aria-label={addLabel}
          className={`${swatchSize} rounded-full relative flex items-center justify-center cursor-pointer transition-transform hover:scale-105 shrink-0 ${
            open ? 'ring-2 ring-stone-900 ring-offset-1' : 'ring-1 ring-stone-300'
          }`}
          style={{
            background:
              'conic-gradient(from 0deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
          }}
        >
          <span className="w-[70%] h-[70%] rounded-full bg-white flex items-center justify-center shadow-xs">
            <svg className="w-3 h-3 text-stone-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </button>

        {swatches.map((sw) => {
          const active = (value || '').toLowerCase() === sw.hex.toLowerCase();
          return (
            <button
              key={sw.hex}
              type="button"
              onClick={() => {
                const next = hexToHsv(sw.hex);
                hsvRef.current = next;
                latestHexRef.current = sw.hex.toUpperCase();
                syncDomVisuals(next.h, next.s, next.v, sw.hex);
                onPreview?.(sw.hex);
                onChange(sw.hex);
              }}
              title={sw.label || sw.hex}
              aria-label={sw.label || sw.hex}
              className={`${swatchSize} rounded-full border cursor-pointer transition-transform hover:scale-105 shrink-0 ${
                active ? 'ring-2 ring-stone-900 ring-offset-1 border-white' : 'border-stone-300'
              }`}
              style={{ backgroundColor: sw.hex }}
            />
          );
        })}
      </div>

      {/* Zero-Lag Interactive 2D Saturation/Value + Hue Spectrum Picker */}
      {open && (
        <div className="rounded-2xl border border-stone-200 bg-white p-2.5 shadow-lg space-y-2.5 select-none">
          <div
            ref={svBoxRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              applyFromSv(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              applyFromSv(e.clientX, e.clientY);
            }}
            onPointerUp={commitDrag}
            onPointerCancel={commitDrag}
            className="relative w-full h-32 rounded-xl overflow-hidden cursor-crosshair touch-none border border-stone-200/80"
            style={{
              backgroundColor: hsvToHex(initHsv.h, 1, 1),
              backgroundImage:
                'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
            }}
          >
            <span
              ref={svThumbRef}
              className="pointer-events-none absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.45)] will-change-transform"
              style={{
                left: `${initHsv.s * 100}%`,
                top: `${(1 - initHsv.v) * 100}%`,
                backgroundColor: initHex,
              }}
            />
          </div>

          <div
            ref={hueBarRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              applyFromHue(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              applyFromHue(e.clientX);
            }}
            onPointerUp={commitDrag}
            onPointerCancel={commitDrag}
            className="relative w-full h-3.5 rounded-full cursor-pointer touch-none border border-stone-200/80"
            style={{
              background:
                'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
          >
            <span
              ref={hueThumbRef}
              className="pointer-events-none absolute top-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-stone-900 shadow-sm will-change-transform"
              style={{ left: `${(initHsv.h / 360) * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <span
              ref={chipRef}
              className="w-7 h-7 rounded-lg border border-stone-300 shrink-0 shadow-inner"
              style={{ backgroundColor: initHex }}
            />
            <input
              ref={hexInputRef}
              type="text"
              defaultValue={initHex}
              maxLength={7}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
                  const next = hexToHsv(raw);
                  hsvRef.current = next;
                  latestHexRef.current = raw.toUpperCase();
                  syncDomVisuals(next.h, next.s, next.v, raw);
                  onPreview?.(raw);
                  onChange(raw);
                }
              }}
              className="flex-1 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-mono font-semibold text-stone-900 uppercase focus:outline-none focus:ring-2 focus:ring-stone-800/20"
              aria-label="Hex color code"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[#182437] text-[#F8F4EC] px-2.5 py-1 text-[11px] font-bold hover:bg-[#C45116] transition cursor-pointer"
            >
              {isAr ? 'تم' : 'OK'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
