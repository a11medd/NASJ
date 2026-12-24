import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { deriveHarmoniousThemeFromElementColor, derivePaletteFromHex } from '../lib/colorTheme';
import {
  applyCalendarPickerSync,
  applyClockPickerSync,
  applyScheduleItemClockSync,
  extractClockFromIso,
  extractClockFromScheduleItem,
} from '../lib/dateSync';
import { applyLiveElementColorToDom, applyLiveThemeToDom } from '../lib/liveDomTheme';
import { FONT_OPTIONS, getLoc, useLiveConfig } from '../liveConfig';
import { useLang } from '../i18n';
import { useStudioLang } from '../studioI18n';
import { EditorialCalendarPicker, EditorialTimePicker } from './DateTimePickers';
import { GuidelineGlyph, SUGGESTED_ICONS, type GlyphName } from './Ornaments';
import { ProColorPicker } from './ProColorPicker';

interface EditableProps {
  id: string;
  label: string;
  value?: string;
  multiline?: boolean;
  onChangeText?: (val: string) => void;
  onDelete?: () => void;
  deleteLabel?: string;
  onAddSibling?: () => void;
  addSiblingLabel?: string;
  isSeal?: boolean;
  iconValue?: GlyphName;
  onChangeIcon?: (icon: GlyphName) => void;
  editorKind?: 'date' | 'time';
  scheduleItemId?: string;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Editable({
  id,
  label,
  value,
  multiline,
  onChangeText,
  onDelete,
  deleteLabel,
  onAddSibling,
  addSiblingLabel,
  isSeal = false,
  iconValue,
  onChangeIcon,
  editorKind,
  scheduleItemId,
  as = 'span',
  className = '',
  style,
  children,
}: EditableProps) {
  const { config, setConfig, isGuestView, isPreviewMode, activeEdit, setActiveEdit } = useLiveConfig();
  const { st } = useStudioLang();
  const elStyle = config.elementStyles[id];

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
    curX: number;
    curY: number;
  } | null>(null);

  if (elStyle?.hidden) return null;

  const ox = elStyle?.offsetX ?? 0;
  const oy = elStyle?.offsetY ?? 0;
  const sc = elStyle?.scale ?? 1;
  const hasTransform = ox !== 0 || oy !== 0 || sc !== 1;

  const mergedStyle: CSSProperties = {
    ...style,
    ...(elStyle?.color ? { color: elStyle.color, WebkitTextFillColor: elStyle.color } : {}),
    ...(elStyle?.fontFamily ? { fontFamily: elStyle.fontFamily } : {}),
    ...(hasTransform
      ? {
          transform: `translate3d(${ox}px, ${oy}px, 0) scale(${sc})`,
          display: as === 'span' ? 'inline-block' : style?.display,
        }
      : {}),
  };

  const Tag = as;

  if (isGuestView || isPreviewMode) {
    return (
      <Tag className={className} style={mergedStyle}>
        {children}
      </Tag>
    );
  }

  const isSelected = activeEdit?.id === id;

  const openEditor = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setActiveEdit({
      id,
      label,
      value,
      multiline,
      onChangeText,
      onDelete,
      deleteLabel,
      onAddSibling,
      addSiblingLabel,
      isSeal,
      iconValue,
      onChangeIcon,
      editorKind,
      scheduleItemId,
      rect: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      },
    });
  };

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragRef.current?.moved) {
      dragRef.current = null;
      return;
    }
    openEditor(e.currentTarget);
  };

  // Drag selected element smoothly via direct DOM transform (0 React lag!)
  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!isSelected) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: ox,
      origY: oy,
      moved: false,
      curX: ox,
      curY: oy,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    d.curX = Math.round(d.origX + dx);
    d.curY = Math.round(d.origY + dy);
    e.currentTarget.style.transform = `translate3d(${d.curX}px, ${d.curY}px, 0) scale(${sc})`;
  };

  const handlePointerUp = (e: PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (d.moved) {
      const finalX = d.curX;
      const finalY = d.curY;
      setConfig((prev) => ({
        ...prev,
        elementStyles: {
          ...prev.elementStyles,
          [id]: {
            ...(prev.elementStyles[id] || {}),
            offsetX: finalX,
            offsetY: finalY,
          },
        },
      }));
      openEditor(e.currentTarget);
    }
    window.setTimeout(() => {
      dragRef.current = null;
    }, 0);
  };

  return (
    <Tag
      data-edit-id={id}
      className={`${className} editable-target${isSelected ? ' is-editing' : ''}`}
      style={mergedStyle}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      title={`${st.edClickHint}: ${label}`}
    >
      {children}
    </Tag>
  );
}

const COLOR_SWATCHES = [
  { hex: '#ffffff', label: 'White' },
  { hex: '#F8F4EC', label: 'Ivory' },
  { hex: '#E8D5B0', label: 'Champagne Gold' },
  { hex: '#F28C45', label: 'Warm Orange' },
  { hex: '#C45116', label: 'NASJ Terracotta' },
  { hex: '#182437', label: 'NASJ Navy' },
  { hex: '#2D3A2E', label: 'Royal Olive' },
  { hex: '#8B1E32', label: 'Crimson Burgundy' },
];

const SEAL_SWATCHES = [
  { hex: '#F2F4F1', label: 'Ivory Pearl' },
  { hex: '#E8D5B0', label: 'Champagne Gold' },
  { hex: '#E5C6C8', label: 'Blush Rose' },
  { hex: '#D8DDE6', label: 'Silver Mist' },
  { hex: '#8B1E32', label: 'Burgundy Wax' },
  { hex: '#2D3A2E', label: 'Olive Wax' },
  { hex: '#1B2A4A', label: 'Navy Wax' },
];

const BG_SWATCHES = [
  { hex: '#ffffff', label: 'Pure White' },
  { hex: '#faf7f2', label: 'Warm Ivory' },
  { hex: '#fdf6f7', label: 'Soft Blush' },
  { hex: '#f4f7f5', label: 'Soft Sage' },
  { hex: '#f3f6fa', label: 'Mist Blue' },
];

/**
 * Smart floating editor popover:
 * - Auto-positions without overlapping the clicked element
 * - Supports Icon Picker Grid (16 luxury glyphs)
 * - Supports Size Slider + X/Y Position controls (+ direct drag on element)
 * - Shows a Smart Theme Harmony Suggestion banner whenever recoloring a single text/element
 */
export function InlineEditorPopover() {
  const { config, setConfig, isGuestView, isPreviewMode, activeEdit, setActiveEdit } = useLiveConfig();
  const { activeLanguage } = useLang();
  const { st, studioDir, studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const boxRef = useRef<HTMLDivElement>(null);
  const [syncTheme, setSyncTheme] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [harmonySuggestionHex, setHarmonySuggestionHex] = useState<string | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number; ready: boolean }>({ top: 80, left: 400, ready: false });

  useEffect(() => {
    setHarmonySuggestionHex(null);
    setShowAdvanced(false);
    if (activeEdit?.id === 'envelope.cta' || activeEdit?.id?.startsWith('hero.')) {
      setSyncTheme(false);
    } else {
      setSyncTheme(true);
    }
  }, [activeEdit?.id]);

  useEffect(() => {
    if (!activeEdit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEdit(null);
    };
    const onDown = (e: globalThis.MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement | null;
        if (target?.closest('.editable-target') || target?.closest('.scene--edit .envelope')) return;
        setActiveEdit(null);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, [activeEdit, setActiveEdit]);

  useLayoutEffect(() => {
    if (!activeEdit || !boxRef.current) return;

    const place = () => {
      const box = boxRef.current;
      if (!box) return;
      const bw = box.offsetWidth || 332;
      const bh = box.offsetHeight || 380;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sidebarW = vw >= 1024 ? 368 : 12;
      const topSafe = 60;
      const pad = 12;
      const gap = 14;
      const r = activeEdit.rect;

      const clampX = (x: number) => Math.max(sidebarW, Math.min(vw - bw - pad, x));
      const clampY = (y: number) => Math.max(topSafe, Math.min(vh - bh - pad, y));

      const spaceBelow = vh - (r.top + r.height) - pad;
      const spaceAbove = r.top - topSafe;
      const spaceRight = vw - (r.left + r.width) - pad;
      const spaceLeft = r.left - sidebarW;

      let left = clampX(r.left + r.width / 2 - bw / 2);
      let top = topSafe;

      if (spaceBelow >= bh + gap) {
        top = r.top + r.height + gap;
      } else if (spaceAbove >= bh + gap) {
        top = r.top - bh - gap;
      } else if (spaceRight >= bw + gap) {
        left = r.left + r.width + gap;
        top = clampY(r.top + r.height / 2 - bh / 2);
      } else if (spaceLeft >= bw + gap) {
        left = r.left - bw - gap;
        top = clampY(r.top + r.height / 2 - bh / 2);
      } else {
        const candidates = [
          { score: spaceRight, l: clampX(r.left + r.width + gap), t: clampY(r.top) },
          { score: spaceLeft, l: clampX(r.left - bw - gap), t: clampY(r.top) },
          { score: spaceBelow, l: clampX(r.left + r.width / 2 - bw / 2), t: clampY(r.top + r.height + gap) },
          { score: spaceAbove, l: clampX(r.left + r.width / 2 - bw / 2), t: clampY(r.top - bh - gap) },
        ];
        candidates.sort((a, b) => b.score - a.score);
        left = candidates[0].l;
        top = candidates[0].t;
      }

      setPos({ top: Math.round(top), left: Math.round(left), ready: true });
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(boxRef.current);
    window.addEventListener('resize', place);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [activeEdit]);

  if (isGuestView || isPreviewMode || !activeEdit) return null;

  const currentStyle = config.elementStyles[activeEdit.id] || {};
  const ox = currentStyle.offsetX ?? 0;
  const oy = currentStyle.offsetY ?? 0;
  const sc = currentStyle.scale ?? 1;

  const updateSingleStyle = (patch: Partial<typeof currentStyle>) => {
    setConfig((prev) => ({
      ...prev,
      elementStyles: {
        ...prev.elementStyles,
        [activeEdit.id]: {
          ...(prev.elementStyles[activeEdit.id] || {}),
          ...patch,
        },
      },
    }));
  };

  const applyColor = (hex: string) => {
    if (activeEdit.isSeal) {
      setConfig((prev) => ({ ...prev, theme: { ...prev.theme, sealColor: hex } }));
      return;
    }
    if (syncTheme && hex.toLowerCase() !== '#ffffff') {
      const derived = derivePaletteFromHex(hex);
      setHarmonySuggestionHex(null);
      setConfig((prev) => {
        const cleanedStyles = { ...prev.elementStyles };
        for (const k of Object.keys(cleanedStyles)) {
          if (cleanedStyles[k]?.color) {
            cleanedStyles[k] = { ...cleanedStyles[k], color: undefined };
          }
        }
        return {
          ...prev,
          elementStyles: cleanedStyles,
          theme: {
            ...prev.theme,
            ...derived,
          },
        };
      });
    } else {
      updateSingleStyle({ color: hex });
      setHarmonySuggestionHex(hex);
    }
  };

  const applyHarmoniousTheme = () => {
    if (!harmonySuggestionHex) return;
    const suggestion = deriveHarmoniousThemeFromElementColor(harmonySuggestionHex);
    applyLiveThemeToDom({
      primary: suggestion.primary,
      bg: suggestion.bg,
      surfaceAlt: suggestion.surfaceAlt,
      cardBg: suggestion.cardBg,
      currentSealColor: config.theme.sealColor,
    });
    setConfig((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        ...suggestion,
      },
    }));
    setHarmonySuggestionHex(null);
  };

  const applyFont = (fontFamily: string) => {
    if (syncTheme) {
      setConfig((prev) => ({
        ...prev,
        fonts: {
          ...prev.fonts,
          ...(activeLanguage.dir === 'rtl' ? { arabic: fontFamily } : { display: fontFamily }),
        },
        elementStyles: {
          ...prev.elementStyles,
          [activeEdit.id]: {
            ...(prev.elementStyles[activeEdit.id] || {}),
            fontFamily: fontFamily || undefined,
          },
        },
      }));
    } else {
      updateSingleStyle({ fontFamily: fontFamily || undefined });
    }
  };

  const resetStyle = () => {
    if (activeEdit.isSeal) {
      setConfig((prev) => ({ ...prev, theme: { ...prev.theme, sealColor: '' } }));
    }
    setConfig((prev) => {
      const next = { ...prev.elementStyles };
      delete next[activeEdit.id];
      return { ...prev, elementStyles: next };
    });
  };

  const handleHide = () => {
    if (activeEdit.onDelete) {
      activeEdit.onDelete();
      setActiveEdit(null);
    } else {
      updateSingleStyle({ hidden: true });
      setActiveEdit(null);
    }
  };

  const harmonyPreview = harmonySuggestionHex ? deriveHarmoniousThemeFromElementColor(harmonySuggestionHex) : null;

  return (
    <div
      ref={boxRef}
      dir={studioDir}
      className={`fixed z-[130] w-[332px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-80px)] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-stone-200 p-3.5 font-sans transition-opacity duration-100 ${
        studioDir === 'rtl' ? 'text-right' : 'text-left'
      } ${pos.ready ? 'opacity-100' : 'opacity-0'}`}
      style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-stone-100">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center justify-center rounded-md bg-stone-900 text-white text-[10px] font-bold px-1.5 py-0.5 uppercase">
            {activeLanguage.shortLabel}
          </span>
          <span className="text-xs font-bold text-stone-900 truncate">{activeEdit.label}</span>
        </div>
        <button
          type="button"
          onClick={() => setActiveEdit(null)}
          className="rounded-lg px-2 py-0.5 text-xs font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          aria-label="Close editor"
        >
          ×
        </button>
      </div>

      {/* Suggested Icons Grid when clicking any Card / Venue Icon */}
      {activeEdit.onChangeIcon && (
        <div className="mb-3">
          <span className="block text-[11px] font-semibold text-stone-700 mb-1.5">
            {st.edChooseIcon}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {SUGGESTED_ICONS.map((ic) => {
              const selected = activeEdit.iconValue === ic.id;
              return (
                <button
                  key={ic.id}
                  type="button"
                  onClick={() => {
                    activeEdit.onChangeIcon?.(ic.id);
                    setActiveEdit({ ...activeEdit, iconValue: ic.id });
                  }}
                  className="nasj-pressable flex flex-col items-center justify-center gap-1 rounded-2xl border py-2 px-1 transition cursor-pointer"
                  style={
                    selected
                      ? { backgroundColor: '#C45116', color: '#F8F4EC', borderColor: '#C45116' }
                      : { backgroundColor: '#182437', color: '#F8F4EC', borderColor: '#182437' }
                  }
                >
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.14)' }}
                  >
                    <GuidelineGlyph name={ic.id} className="w-4 h-4" />
                  </span>
                  <span className="text-[9.5px] font-semibold truncate max-w-full">
                    {isAr ? ic.labelAr : ic.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dress Code Swatch Color Mode */}
      {activeEdit.onChangeSwatchColor ? (
        <div className="space-y-3 mb-3">
          <span className="block text-[11px] font-semibold text-stone-700">
            {st.dressCodeColorLabel}
          </span>
          <ProColorPicker
            value={activeEdit.swatchColor || '#4A5D30'}
            onPreview={(hex) => {
              activeEdit.onChangeSwatchColor?.(hex);
            }}
            onChange={(hex) => {
              activeEdit.onChangeSwatchColor?.(hex);
              setActiveEdit({ ...activeEdit, swatchColor: hex });
            }}
            swatches={[
              { hex: '#4A5D30', label: 'Olive' },
              { hex: '#6D1A2B', label: 'Burgundy' },
              { hex: '#182437', label: 'Navy' },
              { hex: '#1B1B1B', label: 'Black' },
              { hex: '#7D8287', label: 'Grey' },
              { hex: '#C5A880', label: 'Champagne' },
              { hex: '#E8DFD1', label: 'Ivory' },
              { hex: '#C45116', label: 'Terracotta' },
            ]}
            addLabel={st.edCustomColor}
            compact
          />
        </div>
      ) : activeEdit.isSeal || activeEdit.isEnvelope ? (
        <div className="space-y-3 mb-3">
          {/* Envelope & Theme Color Picker */}
          <div>
            <span className="block text-[11px] font-semibold text-stone-700 mb-1.5">
              {st.s3ThemeTitle}
            </span>
            <ProColorPicker
              value={config.theme.primary}
              onPreview={(hex) =>
                applyLiveThemeToDom({
                  primary: hex,
                  currentSealColor: config.theme.sealColor,
                })
              }
              onChange={(hex) => {
                const derived = derivePaletteFromHex(hex);
                setConfig((prev) => {
                  const cleanedStyles = { ...prev.elementStyles };
                  for (const k of Object.keys(cleanedStyles)) {
                    if (cleanedStyles[k]?.color) {
                      cleanedStyles[k] = { ...cleanedStyles[k], color: undefined };
                    }
                  }
                  return {
                    ...prev,
                    elementStyles: cleanedStyles,
                    theme: {
                      ...prev.theme,
                      ...derived,
                    },
                  };
                });
              }}
              swatches={COLOR_SWATCHES.filter((c) => c.hex.toLowerCase() !== '#ffffff')}
              addLabel={st.edCustomColor}
              compact
            />
          </div>

          <div className="border-t border-stone-100 pt-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-stone-700">
                {st.s3SealTitle}
              </span>
              {config.theme.sealColor && (
                <button
                  type="button"
                  onClick={resetStyle}
                  className="text-[10px] text-stone-500 underline cursor-pointer"
                >
                  {st.s3Auto}
                </button>
              )}
            </div>
            <ProColorPicker
              value={config.theme.sealColor || '#F2F4F1'}
              onPreview={(hex) =>
                applyLiveThemeToDom({
                  sealColor: hex,
                  currentPrimary: config.theme.primary,
                })
              }
              onChange={(hex) => applyColor(hex)}
              swatches={SEAL_SWATCHES}
              addLabel={st.edCustomSeal}
              compact
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-stone-100 pt-2.5">
            <div className={config.showCoupleAmpersand ? '' : 'col-span-2'}>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                {config.showCoupleAmpersand ? st.s1SealLeft : st.s1SealSingle}
              </label>
              <input
                dir="ltr"
                maxLength={2}
                className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900"
                value={config.monogramLeft}
                onChange={(e) => setConfig((p) => ({ ...p, monogramLeft: e.target.value.toUpperCase() }))}
              />
            </div>
            {config.showCoupleAmpersand && (
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">{st.s1SealRight}</label>
                <input
                  dir="ltr"
                  maxLength={2}
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900"
                  value={config.monogramRight}
                  onChange={(e) => setConfig((p) => ({ ...p, monogramRight: e.target.value.toUpperCase() }))}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Interactive Calendar Picker when clicking ANY Date element */}
          {activeEdit.editorKind === 'date' && (
            <div className="mb-3">
              <span className="block text-[11px] font-bold text-[#182437] mb-1.5">
                {isAr ? 'اختر اليوم والشهر والسنة' : 'Pick Day, Month & Year'}
              </span>
              <EditorialCalendarPicker
                value={config.calendar}
                onChange={(nextDate) => {
                  setConfig((prev) => {
                    const synced = applyCalendarPickerSync(prev, nextDate);
                    const updatedVal =
                      activeEdit.id === 'calendar.monthYear'
                        ? getLoc(synced.monthYear, activeLanguage.code)
                        : getLoc(synced.displayDate, activeLanguage.code);
                    setActiveEdit({ ...activeEdit, value: updatedVal });
                    return synced;
                  });
                }}
              />
            </div>
          )}

          {/* Interactive Clock Picker (Hour / Minute / Second / AM-PM) when clicking ANY Time element */}
          {activeEdit.editorKind === 'time' && (() => {
            const schedItem = activeEdit.scheduleItemId
              ? config.schedule.find((s) => s.id === activeEdit.scheduleItemId)
              : null;
            const currentClock = schedItem
              ? extractClockFromScheduleItem(schedItem.time, getLoc(schedItem.meridiem, activeLanguage.code))
              : extractClockFromIso(config.eventDateISO);
            return (
              <div className="mb-3">
                <span className="block text-[11px] font-bold text-[#182437] mb-1.5">
                  {isAr ? 'اختر الساعة والدقائق والثواني' : 'Pick Hour, Minutes & Seconds'}
                </span>
                <EditorialTimePicker
                  value={currentClock}
                  onChange={(nextClock) => {
                    setConfig((prev) => {
                      const synced = activeEdit.scheduleItemId
                        ? applyScheduleItemClockSync(prev, activeEdit.scheduleItemId, nextClock)
                        : applyClockPickerSync(prev, nextClock);
                      const nextSched = activeEdit.scheduleItemId
                        ? synced.schedule.find((s) => s.id === activeEdit.scheduleItemId)
                        : null;
                      const updatedVal = nextSched
                        ? activeEdit.id.endsWith('.meridiem')
                          ? getLoc(nextSched.meridiem, activeLanguage.code)
                          : nextSched.time
                        : getLoc(synced.displayTime, activeLanguage.code);
                      setActiveEdit({ ...activeEdit, value: updatedVal });
                      return synced;
                    });
                  }}
                />
              </div>
            );
          })()}

          {activeEdit.onChangeText && (
            <div className="mb-3">
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                {st.edText} ({activeLanguage.name.replace(/\s*\([^)]*\)\s*/g, '')})
              </label>
              {activeEdit.multiline ? (
                <textarea
                  dir={activeLanguage.dir}
                  rows={3}
                  autoFocus
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-800/20"
                  value={activeEdit.value ?? ''}
                  onChange={(e) => {
                    const next = e.target.value;
                    activeEdit.onChangeText?.(next);
                    setActiveEdit({ ...activeEdit, value: next });
                  }}
                />
              ) : (
                <input
                  dir={activeLanguage.dir}
                  autoFocus
                  className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-800/20"
                  value={activeEdit.value ?? ''}
                  onChange={(e) => {
                    const next = e.target.value;
                    activeEdit.onChangeText?.(next);
                    setActiveEdit({ ...activeEdit, value: next });
                  }}
                />
              )}
            </div>
          )}

          {/* Scope Toggle: Full Theme vs This Element Only (Navy default -> Orange selected) */}
          <div className="grid grid-cols-2 gap-1 rounded-full bg-[#182437] p-1 mb-2.5">
            <button
              type="button"
              onClick={() => setSyncTheme(true)}
              className="nasj-pressable rounded-full py-1.5 px-2 text-[10.5px] font-bold transition cursor-pointer"
              style={
                syncTheme
                  ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                  : { backgroundColor: 'transparent', color: 'rgba(248, 244, 236, 0.85)' }
              }
            >
              {st.edScopeTheme}
            </button>
            <button
              type="button"
              onClick={() => setSyncTheme(false)}
              className="nasj-pressable rounded-full py-1.5 px-2 text-[10.5px] font-bold transition cursor-pointer"
              style={
                !syncTheme
                  ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                  : { backgroundColor: 'transparent', color: 'rgba(248, 244, 236, 0.85)' }
              }
            >
              {st.edScopeSingle}
            </button>
          </div>

          {/* Pro Color Picker */}
          <div className="mb-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-stone-600">
                {syncTheme ? st.edThemeColor : st.edSingleColor}
              </span>
              {currentStyle.color && (
                <button
                  type="button"
                  onClick={() => updateSingleStyle({ color: undefined })}
                  className="text-[10px] text-stone-500 underline cursor-pointer"
                >
                  {st.edReset}
                </button>
              )}
            </div>
            <ProColorPicker
              value={
                syncTheme
                  ? config.theme.primary
                  : currentStyle.color || (activeEdit.id === 'envelope.cta' ? '#ffffff' : config.theme.primary)
              }
              onPreview={(hex) => {
                if (syncTheme && hex.toLowerCase() !== '#ffffff') {
                  applyLiveThemeToDom({
                    primary: hex,
                    currentSealColor: config.theme.sealColor,
                  });
                } else {
                  applyLiveElementColorToDom(activeEdit.id, hex);
                }
              }}
              onChange={(hex) => applyColor(hex)}
              swatches={COLOR_SWATCHES}
              addLabel={st.edCustomColor}
              compact
            />
          </div>

          {/* Smart Theme Harmony Suggestion when recoloring a single element */}
          {harmonyPreview && !syncTheme && (
            <div className="mb-3 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold text-emerald-950">
                  {st.edHarmonyPrompt}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="w-3.5 h-3.5 rounded-full border border-white shadow-xs" style={{ backgroundColor: harmonyPreview.primary }} />
                  <span className="w-3.5 h-3.5 rounded-full border border-white shadow-xs" style={{ backgroundColor: harmonyPreview.accent }} />
                  <span className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-xs" style={{ backgroundColor: harmonyPreview.cardBg }} />
                </div>
              </div>
              <button
                type="button"
                onClick={applyHarmoniousTheme}
                className="w-full rounded-lg bg-[#C45116] text-[#F8F4EC] py-1.5 text-[11px] font-bold hover:brightness-110 cursor-pointer"
              >
                {st.edHarmonyBtn}
              </button>
            </div>
          )}

          {/* Quick Page Background Color */}
          {!activeEdit.onChangeIcon && (
            <div className="mb-3">
              <span className="block text-[11px] font-semibold text-stone-600 mb-1.5">{st.edBgColor}</span>
              <ProColorPicker
                value={config.theme.bg}
                onPreview={(bgHex) => applyLiveThemeToDom({ bg: bgHex })}
                onChange={(bgHex) => setConfig((prev) => ({ ...prev, theme: { ...prev.theme, bg: bgHex } }))}
                swatches={BG_SWATCHES}
                addLabel={st.edCustomBg}
                compact
              />
            </div>
          )}

          {!activeEdit.onChangeIcon && (
            <div className="mb-3">
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">{st.edFont}</label>
              <select
                className="w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-800/20"
                value={currentStyle.fontFamily || ''}
                onChange={(e) => applyFont(e.target.value)}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.value}>
                    {!f.value && isAr ? 'الخط الافتراضي للقالب' : f.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      )}

      {/* Progressive Disclosure: Advanced Size & Position inside collapsible extra settings */}
      {!activeEdit.isEnvelope && !activeEdit.onChangeSwatchColor && (
        <div className="mb-3 rounded-xl bg-[#F8F4EC] border border-[#E2D8CA] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className="w-full px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#182437] hover:bg-[#F1E9DC] cursor-pointer transition"
          >
            <span>{st.edAdvancedSettings}</span>
            <span className="text-[10px] text-[#5A6475]">{showAdvanced ? '▲' : '▼'}</span>
          </button>

          {showAdvanced && (
            <div className="px-3 pb-3 pt-1.5 border-t border-[#E6DCD0] space-y-2 nasj-step-enter">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold text-[#5A6475]">
                  {st.edSizePos}
                </span>
                {(ox !== 0 || oy !== 0 || sc !== 1) && (
                  <button
                    type="button"
                    onClick={() => updateSingleStyle({ offsetX: 0, offsetY: 0, scale: 1 })}
                    className="text-[10px] font-semibold text-[#182437] underline cursor-pointer"
                  >
                    {st.edReset}
                  </button>
                )}
              </div>

              {/* Size Slider */}
              <div className="flex items-center gap-2" dir="ltr">
                <span className="text-[10px] font-semibold text-[#5A6475] w-9">{Math.round(sc * 100)}%</span>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  value={sc}
                  onChange={(e) => updateSingleStyle({ scale: Number(e.target.value) })}
                  className="flex-1 accent-[#182437] cursor-pointer"
                  aria-label="Element size"
                />
              </div>

              {/* Fine Position Nudger */}
              <div className="flex items-center justify-between gap-2" dir="ltr">
                <span className="text-[10px] font-mono text-[#5A6475]">
                  X:{ox} · Y:{oy}
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      ['←', -6, 0],
                      ['↑', 0, -6],
                      ['↓', 0, 6],
                      ['→', 6, 0],
                    ] as Array<[string, number, number]>
                  ).map(([sym, dx, dy]) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => updateSingleStyle({ offsetX: ox + dx, offsetY: oy + dy })}
                      className="w-6 h-6 rounded-full border border-[#D9C7B0] bg-white text-[#182437] text-xs font-bold hover:bg-[#F4EFE6] cursor-pointer flex items-center justify-center"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
        <div className="flex items-center gap-1.5">
          {activeEdit.onAddSibling && (
            <button
              type="button"
              onClick={() => activeEdit.onAddSibling?.()}
              className="rounded-lg bg-[#C45116] text-[#F8F4EC] px-2.5 py-1 text-[11px] font-semibold hover:brightness-110 cursor-pointer"
            >
              + {activeEdit.addSiblingLabel || st.edAddItem}
            </button>
          )}
          {!activeEdit.isSeal && (
            <button
              type="button"
              onClick={handleHide}
              className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 text-[11px] font-semibold hover:bg-red-100 cursor-pointer"
            >
              {activeEdit.deleteLabel || (activeEdit.onDelete ? st.edDelete : st.edHide)}
            </button>
          )}
        </div>

        {(currentStyle.color || currentStyle.fontFamily || ox !== 0 || oy !== 0 || sc !== 1) && (
          <button
            type="button"
            onClick={resetStyle}
            className="text-[11px] text-stone-500 hover:text-stone-900 underline cursor-pointer"
          >
            {st.edResetStyle}
          </button>
        )}
      </div>
    </div>
  );
}
