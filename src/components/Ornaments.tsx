import type { CSSProperties } from 'react';
import { useSafeId } from '../lib/shapes';

type SvgProps = { className?: string; style?: CSSProperties };

export type GlyphName =
  | 'rings'
  | 'dresscode'
  | 'music'
  | 'sparkles'
  | 'heart'
  | 'star'
  | 'pin'
  | 'clock'
  | 'cake'
  | 'gradcap'
  | 'baby'
  | 'camera'
  | 'gift'
  | 'champagne'
  | 'flower'
  | 'moon';

export const SUGGESTED_ICONS: Array<{ id: GlyphName; labelAr: string; labelEn: string }> = [
  { id: 'rings', labelAr: 'دبلتين', labelEn: 'Rings' },
  { id: 'dresscode', labelAr: 'ملابس', labelEn: 'Dress Code' },
  { id: 'music', labelAr: 'موسيقى', labelEn: 'Music' },
  { id: 'sparkles', labelAr: 'بريق', labelEn: 'Sparkles' },
  { id: 'heart', labelAr: 'قلب', labelEn: 'Heart' },
  { id: 'star', labelAr: 'نجمة', labelEn: 'Star' },
  { id: 'pin', labelAr: 'موقع', labelEn: 'Location' },
  { id: 'clock', labelAr: 'وقت', labelEn: 'Time' },
  { id: 'cake', labelAr: 'تورتة', labelEn: 'Cake' },
  { id: 'gradcap', labelAr: 'تخرج', labelEn: 'Graduation' },
  { id: 'baby', labelAr: 'مولود', labelEn: 'Baby' },
  { id: 'camera', labelAr: 'تصوير', labelEn: 'Photos' },
  { id: 'gift', labelAr: 'هدية', labelEn: 'Gift' },
  { id: 'champagne', labelAr: 'احتفال', labelEn: 'Toast' },
  { id: 'flower', labelAr: 'وردة', labelEn: 'Flower' },
  { id: 'moon', labelAr: 'هلال', labelEn: 'Crescent' },
];

/** Flourish divider synced with active theme palette via live CSS variables (120fps) */
export function Divider({ className = '' }: SvgProps) {
  const id = useSafeId('dv');

  return (
    <svg className={className} viewBox="0 0 260 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-l`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${id}-r`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand-primary-dark, #1F281F)" />
          <stop offset="0.35" stopColor="var(--brand-accent, #4A5D30)" />
          <stop offset="0.6" stopColor="var(--brand-primary, #2D3A2E)" />
          <stop offset="1" stopColor="var(--brand-primary-dark, #1F281F)" />
        </linearGradient>
      </defs>
      <path d="M6 12H95" stroke={`url(#${id}-l)`} strokeWidth="0.9" />
      <path d="M165 12H254" stroke={`url(#${id}-r)`} strokeWidth="0.9" />
      <g fill={`url(#${id}-g)`}>
        <path d="M130 4.2 135.8 12 130 19.8 124.2 12Z" />
        <path d="M121 12C116 6.3 109 5.8 102.5 9.4 107.8 10 111.3 11 113.4 12 111.3 13 107.8 14 102.5 14.6 109 18.2 116 17.7 121 12Z" />
        <path d="M139 12C144 6.3 151 5.8 157.5 9.4 152.2 10 148.7 11 146.6 12 148.7 13 152.2 14 157.5 14.6 151 18.2 144 17.7 139 12Z" />
        <circle cx="98.5" cy="12" r="1.7" />
        <circle cx="161.5" cy="12" r="1.7" />
      </g>
      <circle cx="130" cy="12" r="1.5" fill="var(--brand-bg, #ffffff)" />
    </svg>
  );
}

/** Filigree ornament for the inner corners of the ivory card */
export function CornerFlourish({ className = '' }: SvgProps) {
  const id = useSafeId('cf');

  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand-primary-dark, #1F281F)" />
          <stop offset="0.35" stopColor="var(--brand-accent, #4A5D30)" />
          <stop offset="0.62" stopColor="var(--brand-primary, #2D3A2E)" />
          <stop offset="1" stopColor="var(--brand-accent, #4A5D30)" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 31C5 16.5 16.5 5 31 5" strokeWidth="0.95" />
        <path d="M12 22.5C12 16.5 16.5 12 22.5 12C26.6 12 28.2 15.4 26.3 17.6C24.6 19.5 21.6 18.4 22.3 16.2" strokeWidth="0.85" />
        <path d="M31 5C36 5 39.6 6.6 43 10" strokeWidth="0.7" />
        <path d="M5 31C5 36 6.6 39.6 10 43" strokeWidth="0.7" />
      </g>
      <g fill={`url(#${id})`}>
        <path d="M31.5 8.6C34.4 6.4 38.3 6.6 40.8 8.8 37.8 9.9 34.7 10.1 31.5 8.6Z" />
        <path d="M8.6 31.5C6.4 34.4 6.6 38.3 8.8 40.8 9.9 37.8 10.1 34.7 8.6 31.5Z" />
        <path d="M3 0.8 5.2 3 3 5.2 0.8 3Z" />
        <circle cx="44" cy="12" r="1" />
        <circle cx="12" cy="44" r="1" />
      </g>
    </svg>
  );
}

/** Thin hand-drawn flourish (inherits currentColor) */
export function Flourish({ className = '', style }: SvgProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 140 12" fill="none" aria-hidden="true">
      <path d="M2 6C28 6 44 1.5 70 6C96 10.5 112 6 138 6" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M70 2.6 72.6 6 70 9.4 67.4 6Z" fill="currentColor" />
    </svg>
  );
}

export function PinIcon({ className = '' }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21.5s-6.5-6.2-6.5-11.3A6.5 6.5 0 0 1 12 3.7a6.5 6.5 0 0 1 6.5 6.5c0 5.1-6.5 11.3-6.5 11.3Z" />
      <circle cx="12" cy="10.2" r="2.4" />
    </svg>
  );
}

export function WhatsAppIcon({ className = '' }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2.5a9.44 9.44 0 0 0-8.1 14.28L2.5 21.5l4.86-1.4A9.44 9.44 0 1 0 12.04 2.5Zm0 17.2a7.74 7.74 0 0 1-3.95-1.08l-.28-.17-2.88.83.85-2.8-.19-.29a7.76 7.76 0 1 1 6.45 3.51Z" />
      <path d="M16.3 13.9c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.52.12-.16.23-.6.76-.73.91-.14.16-.27.18-.5.06-.23-.12-.98-.36-1.87-1.15-.69-.62-1.16-1.38-1.3-1.61-.13-.23-.01-.36.1-.47.11-.11.23-.27.35-.41.12-.14.16-.23.23-.39.08-.16.04-.29-.02-.41-.06-.12-.52-1.26-.72-1.72-.19-.45-.38-.39-.52-.4h-.45a.86.86 0 0 0-.62.29c-.21.23-.82.8-.82 1.95s.84 2.26.96 2.42c.12.16 1.65 2.52 4 3.53.56.24 1 .39 1.34.5.56.18 1.07.15 1.48.09.45-.07 1.38-.56 1.57-1.11.2-.55.2-1.02.14-1.11-.06-.1-.21-.16-.44-.27Z" />
    </svg>
  );
}

export function NoteIcon({ className = '' }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3.2v11.3a2.6 2.6 0 1 1-1.6-2.4V7.3l-8 1.8v7.6A2.6 2.6 0 1 1 7.8 14.3V5.4L19 3.2Z" />
    </svg>
  );
}

function ThemeDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--brand-primary-dark, #1F281F)" />
        <stop offset="0.35" stopColor="var(--brand-accent, #4A5D30)" />
        <stop offset="0.62" stopColor="var(--brand-primary, #2D3A2E)" />
        <stop offset="1" stopColor="var(--brand-primary-dark, #1F281F)" />
      </linearGradient>
    </defs>
  );
}

export function StarMark({ className = '' }: SvgProps) {
  const id = useSafeId('st');
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <ThemeDefs id={id} />
      <path d="M12 1.5C12.7 8 16 11.3 22.5 12 16 12.7 12.7 16 12 22.5 11.3 16 8 12.7 1.5 12 8 11.3 11.3 8 12 1.5Z" fill={`url(#${id})`} />
    </svg>
  );
}

export function DiamondMark({ className = '' }: SvgProps) {
  const id = useSafeId('dm');
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <ThemeDefs id={id} />
      <path d="M12 1.8 22.2 12 12 22.2 1.8 12Z" fill="none" stroke={`url(#${id})`} strokeWidth="1.3" />
      <path d="M12 7 17 12 12 17 7 12Z" fill={`url(#${id})`} />
    </svg>
  );
}

export function FleuronRow({ center = 'heart', className = '' }: SvgProps & { center?: 'heart' | 'star' }) {
  const id = useSafeId('fr');
  const g = `url(#${id})`;

  const fleuron = (
    <>
      <path d="M1 12.5C5 12.5 7.5 11 9.2 8.6" fill="none" stroke={g} strokeWidth="1" strokeLinecap="round" />
      <path d="M9.2 8.6C9.8 5.2 13.4 3.4 16.6 5.1 18.8 6.3 19.4 9.3 22.8 9.8 20.4 12.4 16.6 14.1 13.1 13.3 10.1 12.6 8.6 10.7 9.2 8.6Z" fill={g} />
      <path d="M11 10.6C13.5 9.4 16.4 9.1 19.6 9.6" fill="none" stroke="var(--brand-primary-dark, #1F281F)" strokeOpacity="0.45" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M4.4 12.3C4 14.6 5.4 16.4 7.4 16.2 8.8 16 9.2 14.4 8.1 13.8" fill="none" stroke={g} strokeWidth="0.9" strokeLinecap="round" />
    </>
  );

  return (
    <svg className={className} viewBox="0 0 220 24" fill="none" aria-hidden="true">
      <ThemeDefs id={id} />
      <defs>
        <linearGradient id={`${id}-l`} x1="0" x2="1">
          <stop offset="0" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--brand-primary, #2D3A2E)" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path d="M4 12H70" stroke={`url(#${id}-l)`} strokeWidth="0.8" />
      <path d="M216 12H150" stroke={`url(#${id}-l)`} strokeWidth="0.8" />
      <g transform="translate(96 0) scale(-1 1)">{fleuron}</g>
      <g transform="translate(124 0)">{fleuron}</g>
      {center === 'heart' ? (
        <path
          d="M110 17.6S103.9 13.8 103.9 9.7A3.25 3.25 0 0 1 110 8.1 3.25 3.25 0 0 1 116.1 9.7C116.1 13.8 110 17.6 110 17.6Z"
          stroke={g}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : (
        <path d="M110 4.5C110.4 9.2 112.8 11.6 117.5 12 112.8 12.4 110.4 14.8 110 19.5 109.6 14.8 107.2 12.4 102.5 12 107.2 11.6 109.6 9.2 110 4.5Z" fill={g} />
      )}
    </svg>
  );
}

/* ───────────── Full Editable Luxury Line-Icon Library (16 Glyphs) ───────────── */

export function GuidelineGlyph({ name, className = '' }: SvgProps & { name: GlyphName }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" {...common}>
      {name === 'rings' && (
        <>
          <circle cx="9.2" cy="13.5" r="5.2" />
          <circle cx="14.8" cy="13.5" r="5.2" />
          <path d="M12 4.2 13.4 6.2 12 7.8 10.6 6.2Z" />
        </>
      )}
      {name === 'sparkles' && (
        <>
          <path d="M12 3.2C12.5 7.4 14.6 9.5 18.8 10 14.6 10.5 12.5 12.6 12 16.8 11.5 12.6 9.4 10.5 5.2 10 9.4 9.5 11.5 7.4 12 3.2Z" />
          <path d="M18.2 15.2C18.4 17 19.3 17.9 21.1 18.1 19.3 18.3 18.4 19.2 18.2 21 18 19.2 17.1 18.3 15.3 18.1 17.1 17.9 18 17 18.2 15.2Z" />
          <path d="M5.6 15.8C5.8 17 6.4 17.6 7.6 17.8 6.4 18 5.8 18.6 5.6 19.8 5.4 18.6 4.8 18 3.6 17.8 4.8 17.6 5.4 17 5.6 15.8Z" />
        </>
      )}
      {name === 'dresscode' && (
        <>
          <path d="M9.8 7.5C9.8 5.9 10.8 5 12 5c1.3 0 2.3.9 2.3 2.2 0 1.2-.9 1.8-2.3 2.7v1.5" />
          <path d="M12 11.4 3.5 17c-.8.5-.4 1.8.6 1.8h15.8c1 0 1.4-1.3.6-1.8L12 11.4Z" />
        </>
      )}
      {name === 'music' && (
        <>
          <path d="M9.5 17.8V6.4l9-2v11.4" />
          <path d="M9.5 10.2l9-2" />
          <circle cx="7.2" cy="17.8" r="2.3" />
          <circle cx="16.2" cy="15.8" r="2.3" />
        </>
      )}
      {name === 'heart' && (
        <path d="M12 20.5S4 15.2 4 9.6A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8 2.8c0 5.6-8 10.9-8 10.9Z" />
      )}
      {name === 'star' && (
        <path d="M12 3.2 14.7 8.8l6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />
      )}
      {name === 'pin' && (
        <>
          <path d="M12 21.2s-6.2-5.9-6.2-10.8A6.2 6.2 0 0 1 12 4.2a6.2 6.2 0 0 1 6.2 6.2c0 4.9-6.2 10.8-6.2 10.8Z" />
          <circle cx="12" cy="10.4" r="2.3" />
        </>
      )}
      {name === 'clock' && (
        <>
          <circle cx="12" cy="12" r="8.4" />
          <path d="M12 7.2V12l3.2 2" />
        </>
      )}
      {name === 'cake' && (
        <>
          <path d="M4 19.5h16M5.5 19.5v-5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5.5" />
          <path d="M5.5 15.5c1.5 1 3 1 4.5 0s3-1 4.5 0 2.5 1 4 0" />
          <path d="M12 12V8.8M12 6.4c.7-.8.7-1.6 0-2.4-.7.8-.7 1.6 0 2.4Z" />
        </>
      )}
      {name === 'gradcap' && (
        <>
          <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
          <path d="M6.5 11.6v4.6c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-4.6" />
          <path d="M20 10.5v5.2" />
        </>
      )}
      {name === 'baby' && (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M9.5 11h.01M14.5 11h.01" strokeWidth="2.1" />
          <path d="M9.5 14.5c.8.9 1.6 1.3 2.5 1.3s1.7-.4 2.5-1.3" />
          <path d="M12 4.5c-.8 0-1.5.7-1.5 1.5s.7 1.2 1.5 1.2" />
        </>
      )}
      {name === 'camera' && (
        <>
          <path d="M4 8.5h3l1.6-2.3h6.8L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z" />
          <circle cx="12" cy="13.8" r="3.2" />
        </>
      )}
      {name === 'gift' && (
        <>
          <rect x="4" y="9" width="16" height="4" rx="1" />
          <path d="M5.5 13v6.5h13V13M12 9v10.5" />
          <path d="M12 9c-1.8 0-4-.6-4-2.3A1.7 1.7 0 0 1 9.7 5c1.5 0 2.3 1.7 2.3 4Z" />
          <path d="M12 9c1.8 0 4-.6 4-2.3A1.7 1.7 0 0 0 14.3 5C12.8 5 12 6.7 12 9Z" />
        </>
      )}
      {name === 'champagne' && (
        <>
          <path d="M8 4h8l-1 6.5a3 3 0 0 1-3 2.5 3 3 0 0 1-3-2.5L8 4Z" />
          <path d="M12 13v7M8.5 20h7M8.8 7.5h6.4" />
        </>
      )}
      {name === 'flower' && (
        <>
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 4.5a2.6 2.6 0 0 1 2.6 2.6c0 1.4-2.6 2.7-2.6 2.7s-2.6-1.3-2.6-2.7A2.6 2.6 0 0 1 12 4.5Z" />
          <path d="M12 19.5a2.6 2.6 0 0 1-2.6-2.6c0-1.4 2.6-2.7 2.6-2.7s2.6 1.3 2.6 2.7a2.6 2.6 0 0 1-2.6 2.6Z" />
          <path d="M4.5 12a2.6 2.6 0 0 1 2.6-2.6c1.4 0 2.7 2.6 2.7 2.6s-1.3 2.6-2.7 2.6A2.6 2.6 0 0 1 4.5 12Z" />
          <path d="M19.5 12a2.6 2.6 0 0 1-2.6 2.6c-1.4 0-2.7-2.6-2.7-2.6s1.3-2.6 2.7-2.6a2.6 2.6 0 0 1 2.6 2.6Z" />
        </>
      )}
      {name === 'moon' && (
        <path d="M18.5 14.5A7.2 7.2 0 0 1 9.5 5.5a7.3 7.3 0 1 0 9 9Z" />
      )}
    </svg>
  );
}

export function ClockIcon({ className = '' }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.2V12l3.2 2" />
    </svg>
  );
}
