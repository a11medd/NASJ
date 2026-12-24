import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { getOccasionCoverImage, OCCASION_PRESETS, type OccasionId } from '../../liveConfig';
import { useStudioLang, type StudioLangCode } from '../../studioI18n';

export type NasjButtonVariant = 'primary' | 'secondary' | 'navy' | 'orange' | 'ghost';
export type NasjButtonSize = 'sm' | 'md' | 'lg';

interface NasjButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: NasjButtonVariant;
  size?: NasjButtonSize;
  selected?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const SIZE_CLASSES: Record<NasjButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-[11.5px] gap-1.5',
  md: 'px-5 py-2.5 text-xs gap-2',
  lg: 'px-7 py-3.5 text-sm gap-2.5',
};

/**
 * Unified NASJ Dark Rounded Pill Button System with Signature Orange (#C45116) Press & Active Shift:
 * - `primary` / `navy`: Deep editorial navy rounded pill (#182437) that shifts smoothly to #C45116 on press/selected
 * - `orange`: Signature NASJ burnt-orange rounded pill (#C45116) for key highlights & edit actions
 * - `secondary`: Quiet warm ivory rounded pill (#FFFDF9 + hairline #D9C7B0)
 */
export function NasjButton({
  variant = 'secondary',
  size = 'md',
  selected = false,
  loading = false,
  disabled,
  fullWidth = false,
  className = '',
  style,
  type = 'button',
  children,
  ...rest
}: NasjButtonProps) {
  const isNavy = (variant === 'primary' || variant === 'navy') && !selected;
  const isOrange = variant === 'orange' || selected;

  const variantStyles: Record<NasjButtonVariant, React.CSSProperties> = {
    primary: selected
      ? { backgroundColor: '#C45116', color: '#F8F4EC', border: '1px solid #C45116' }
      : { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #182437' },
    navy: selected
      ? { backgroundColor: '#C45116', color: '#F8F4EC', border: '1px solid #C45116' }
      : { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #182437' },
    orange: {
      backgroundColor: '#C45116',
      color: '#F8F4EC',
      border: '1px solid #C45116',
    },
    secondary: selected
      ? { backgroundColor: '#C45116', color: '#F8F4EC', border: '1px solid #C45116' }
      : { backgroundColor: '#FFFDF9', color: '#182437', border: '1px solid #D9C7B0' },
    ghost: {
      backgroundColor: 'transparent',
      color: '#455064',
      border: '1px solid transparent',
    },
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`nasj-btn-hover nasj-pressable inline-flex items-center justify-center rounded-full font-semibold cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45116]/45 focus-visible:ring-offset-1 focus-visible:ring-offset-[#F8F4EC] disabled:opacity-45 disabled:cursor-not-allowed ${
        SIZE_CLASSES[size]
      } ${fullWidth ? 'w-full' : ''} ${isNavy ? 'nasj-btn-navy' : ''} ${isOrange ? 'nasj-btn-orange' : ''} ${className}`}
      style={{ ...variantStyles[variant], ...style }}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
        />
      )}
      {children}
    </button>
  );
}

export interface SlidingPillItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface SlidingPillGroupProps<T extends string> {
  items: Array<SlidingPillItem<T>>;
  value: T;
  onChange: (value: T) => void;
  tone?: 'light' | 'dark' | 'sand';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Animated Sliding Selection Pill Group (RTL & LTR + Language-Switch Reactive):
 * Smoothly glides the signature orange (#C45116) selection indicator whenever the active tab,
 * label widths, OR page language/direction (RTL <-> LTR) changes.
 */
export function SlidingPillGroup<T extends string>({
  items,
  value,
  onChange,
  tone = 'light',
  size = 'sm',
  fullWidth = false,
  ariaLabel,
  className = '',
}: SlidingPillGroupProps<T>) {
  const { studioLang, studioDir } = useStudioLang();
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; top: number; width: number; height: number; ready: boolean }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const itemsKey = items.map((i) => `${i.id}:${i.label}`).join('|');

  const measure = () => {
    const container = containerRef.current;
    const activeBtn = btnRefs.current[value];
    if (!container || !activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measure();
    const raf1 = window.requestAnimationFrame(() => {
      measure();
      window.requestAnimationFrame(measure);
    });
    const t = window.setTimeout(measure, 45);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, itemsKey, studioLang, studioDir]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    for (const el of Object.values(btnRefs.current)) {
      if (el) ro.observe(el);
    }
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, itemsKey, studioLang, studioDir]);

  const isSand = tone === 'sand';
  const isDark = tone === 'dark';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center rounded-full p-1 ${fullWidth ? 'w-full' : 'max-w-full overflow-x-auto'} ${className}`}
      style={
        isSand
          ? {
              backgroundColor: '#EFE8DC',
              border: '1px solid #DFD3C3',
            }
          : {
              backgroundColor: isDark ? 'rgba(24, 36, 55, 0.96)' : '#182437',
              border: '1px solid rgba(217, 199, 176, 0.42)',
            }
      }
    >
      {/* Gliding Orange Selection Pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          left: 0,
          top: 0,
          width: indicator.width,
          height: indicator.height,
          transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
          backgroundColor: '#C45116',
          boxShadow: '0 4px 12px -4px rgba(196, 81, 22, 0.5)',
          opacity: indicator.ready ? 1 : 0,
          transition:
            'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), height 200ms ease, opacity 140ms ease',
        }}
      />

      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`nasj-pressable relative z-[1] inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap cursor-pointer select-none transition-colors duration-200 ${
              isSand ? 'hover:text-[#182437]' : 'hover:text-white'
            } ${fullWidth ? 'flex-1' : 'shrink-0'} ${size === 'md' ? 'px-4 py-2 text-xs' : 'px-3 py-2 text-[11px]'}`}
            style={{
              color: active ? '#F8F4EC' : isSand ? '#182437' : 'rgba(248, 244, 236, 0.86)',
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

import { CrownIcon, useVipPrompt } from '../VipUpgradePopover';

interface LockedFeatureCardProps {
  title: string;
  description: string;
  planBadge: string;
  upgradeLabel: string;
  preserveHint: string;
  onUpgrade: () => void;
  compact?: boolean;
}

/**
 * Interactive Crown-badged VIP feature item for Basic plan:
 * Displays a crisp Crown icon beside the feature; clicking opens the spotlight-style
 * VIP upgrade message explaining how to upgrade to VIP.
 */
export function LockedFeatureCard({
  title,
  description,
  planBadge,
  onUpgrade,
  compact = false,
}: LockedFeatureCardProps) {
  const { openVipPrompt } = useVipPrompt();

  return (
    <button
      type="button"
      onClick={(e) => openVipPrompt(e, title, onUpgrade)}
      className={`nasj-btn-hover nasj-pressable w-full text-start rounded-2xl border border-[#DFD3C3] bg-[#F8F4EC]/85 hover:bg-[#FFFDF9] cursor-pointer transition ${
        compact ? 'p-3.5 space-y-1.5' : 'p-4 space-y-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'rgba(196, 81, 22, 0.12)', color: '#C45116' }}
          >
            <CrownIcon className="w-3.5 h-3.5" />
          </span>
          <p className="text-xs font-bold text-[#182437] leading-snug">{title}</p>
        </div>
        <span
          className="shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
          style={{ backgroundColor: '#182437', color: '#F8F4EC' }}
        >
          <CrownIcon className="w-3 h-3 text-[#F28C45]" />
          <span>{planBadge}</span>
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-[#5A6475]">{description}</p>
    </button>
  );
}

export interface PreviewableTemplate {
  id: string;
  names: Record<StudioLangCode, string>;
  badges: Record<StudioLangCode, string>;
  occasion: OccasionId;
  primary: string;
  bg: string;
  surfaceAlt: string;
  featured?: boolean;
}

interface IPhoneMockupProps {
  template: PreviewableTemplate;
  lang: StudioLangCode;
  size?: 'card' | 'large';
  customPhotoUrl?: string;
  customKicker?: string;
  customNames?: string;
  customDate?: string;
  customVenue?: string;
}

/**
 * Editorial iPhone Mockup with isolated stacking context (`isolate` + Dynamic Island `z-[2]`)
 * so the notch ALWAYS stays strictly beneath sticky headers while scrolling!
 */
export function IPhoneMockup({
  template,
  lang,
  size = 'card',
  customPhotoUrl,
  customKicker,
  customNames,
  customDate,
  customVenue,
}: IPhoneMockupProps) {
  const isAr = lang === 'ar';
  const occPreset = OCCASION_PRESETS.find((o) => o.id === template.occasion) || OCCASION_PRESETS[0];

  const photoSrc = customPhotoUrl || getOccasionCoverImage(template.occasion);
  const titleLine =
    customNames ||
    (occPreset.showCoupleNames
      ? `${occPreset.groom[lang] || occPreset.groom.ar} & ${occPreset.bride[lang] || occPreset.bride.ar}`
      : occPreset.groom[lang] || occPreset.groom.ar);
  const kickerLine = customKicker || occPreset.inviteTitle[lang] || occPreset.inviteTitle.ar;
  const dateLine = customDate || occPreset.displayDate[lang] || occPreset.displayDate.ar;
  const venueLine = customVenue || occPreset.venueName[lang] || occPreset.venueName.ar;

  const isLarge = size === 'large';

  return (
    <div
      className={`isolate relative mx-auto select-none ${
        isLarge ? 'w-[248px] sm:w-[272px]' : 'w-[172px] sm:w-[184px]'
      }`}
      style={{
        borderRadius: isLarge ? 38 : 30,
        padding: isLarge ? 8 : 6,
        backgroundColor: '#182437',
        boxShadow: isLarge
          ? '0 22px 44px -22px rgba(24, 36, 55, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.14)'
          : '0 14px 28px -18px rgba(24, 36, 55, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.12)',
      }}
    >
      {/* Inner Phone Screen (Dynamic Island lives strictly INSIDE this clipped stacking context) */}
      <div
        className="relative w-full overflow-hidden flex flex-col"
        style={{
          aspectRatio: '9 / 17.5',
          borderRadius: isLarge ? 30 : 24,
          backgroundColor: template.bg || '#ffffff',
        }}
      >
        {/* Subtle Dynamic Island Notch (low z-[2] inside isolated screen — NEVER bleeds over headers!) */}
        <div
          aria-hidden="true"
          className={`absolute left-1/2 -translate-x-1/2 z-[2] rounded-full bg-[#0F1724] ${
            isLarge ? 'top-2 w-16 h-4' : 'top-1.5 w-12 h-3'
          }`}
        />

        {/* Invitation Hero Cover Portion */}
        <div
          className="relative w-full flex-1 overflow-hidden"
          style={{ backgroundColor: template.primary }}
        >
          <img
            src={photoSrc}
            alt={template.names[lang]}
            loading="eager"
            className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.03]"
            style={{ objectPosition: '50% 18%' }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(24, 32, 42, 0.28) 14%, rgba(24, 32, 42, 0.42) 34%, ${template.primary}12 64%, ${template.primary}cc 100%)`,
            }}
          />

          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className={`absolute inset-x-3 text-center text-[#F8F4EC] ${
              isLarge ? 'top-9 space-y-1' : 'top-6 space-y-0.5'
            }`}
            style={{ textShadow: '0 2px 10px rgba(15, 23, 36, 0.58)' }}
          >
            <p
              className={`${
                isLarge ? 'text-[9.5px]' : 'text-[7.5px]'
              } tracking-[0.14em] uppercase opacity-90 truncate`}
            >
              {kickerLine}
            </p>
            <p
              className={`${
                isLarge ? 'text-[21px]' : 'text-[14.5px]'
              } font-bold leading-tight drop-shadow-xs`}
              style={{
                fontFamily: isAr ? "'Amiri', Georgia, serif" : "'Cormorant Garamond', Georgia, serif",
              }}
            >
              {titleLine}
            </p>
            <p className={`${isLarge ? 'text-[10px]' : 'text-[8px]'} opacity-90 truncate`}>
              {dateLine}
            </p>
          </div>
        </div>

        {/* Lower Editorial Invitation Card Peek */}
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className={`relative z-[1] text-center flex flex-col items-center justify-center ${
            isLarge ? 'px-4 py-3.5 space-y-1.5' : 'px-2.5 py-2.5 space-y-1'
          }`}
          style={{
            backgroundColor: template.bg || '#FFFDF9',
            borderTop: `2px solid ${template.primary}22`,
          }}
        >
          <span
            aria-hidden="true"
            className="w-6 h-[1.5px] rounded-full"
            style={{ backgroundColor: template.primary }}
          />
          <p
            className={`${isLarge ? 'text-[11px]' : 'text-[8.5px]'} font-bold truncate max-w-full`}
            style={{ color: template.primary }}
          >
            {venueLine}
          </p>
          <div className="flex items-center justify-center gap-1 pt-0.5">
            <span
              className={`${isLarge ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full`}
              style={{ backgroundColor: template.primary }}
            />
            <span
              className={`${isLarge ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full border border-[#D9C7B0]`}
              style={{ backgroundColor: template.surfaceAlt }}
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-14 h-1 rounded-full bg-[#182437]/25"
        />
      </div>
    </div>
  );
}
