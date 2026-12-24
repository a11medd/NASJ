interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  showTagline?: boolean;
  tagline?: string;
  onClick?: () => void;
  title?: string;
}

/**
 * Official NASJ (نَسج.) Classic Editorial Brand Lockup:
 * - Arabic "نَسج" set in authentic Aref Ruqaa calligraphy
 * - Signature burnt-orange dot (#C45116 / #F28C45) right after the Arabic word
 * - Hairline beige rule (#D9C7B0) + tracked editorial serif "NASJ"
 */
export function BrandLogo({
  size = 'md',
  tone = 'dark',
  showTagline = false,
  tagline,
  onClick,
  title,
}: BrandLogoProps) {
  const isLight = tone === 'light';
  const inkColor = isLight ? '#F8F4EC' : '#182437';
  const dividerColor = isLight ? 'rgba(217, 199, 176, 0.45)' : '#D9C7B0';
  const subColor = isLight ? 'rgba(248, 244, 236, 0.78)' : '#5A6475';

  const arSize =
    size === 'lg'
      ? 'text-[34px] sm:text-[40px]'
      : size === 'sm'
        ? 'text-[22px]'
        : 'text-[27px] sm:text-[30px]';

  const dotSize =
    size === 'lg'
      ? 'w-2.5 h-2.5 mb-1.5'
      : size === 'sm'
        ? 'w-1.5 h-1.5 mb-1'
        : 'w-2 h-2 mb-1';

  const enSize =
    size === 'lg'
      ? 'text-[15px] tracking-[0.34em]'
      : size === 'sm'
        ? 'text-[10.5px] tracking-[0.28em]'
        : 'text-[12.5px] tracking-[0.32em]';

  const barHeight = size === 'lg' ? 'h-7' : size === 'sm' ? 'h-4' : 'h-5';

  const lockup = (
    <div className="inline-flex flex-col">
      <div className="inline-flex items-center gap-2.5 select-none" dir="rtl">
        {/* Arabic Ruqaa Wordmark + Signature Orange Dot */}
        <span className="inline-flex items-baseline leading-none">
          <span
            lang="ar"
            className={`${arSize} font-bold leading-none`}
            style={{
              fontFamily: "'Aref Ruqaa', serif",
              color: inkColor,
              letterSpacing: 0,
            }}
          >
            نَسج
          </span>
          <span
            aria-hidden="true"
            className={`inline-block rounded-full ${dotSize} ms-0.5 shrink-0`}
            style={{
              background: 'linear-gradient(135deg, #F28C45 0%, #C45116 100%)',
              boxShadow: '0 0 0 1px rgba(196, 81, 22, 0.14)',
            }}
          />
        </span>

        {/* Classic Editorial Hairline Divider */}
        <span
          aria-hidden="true"
          className={`w-[1px] ${barHeight} shrink-0`}
          style={{ backgroundColor: dividerColor }}
        />

        {/* Latin Classic Editorial Serif Wordmark */}
        <span
          dir="ltr"
          lang="en"
          className={`${enSize} font-semibold uppercase leading-none`}
          style={{
            fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif",
            color: inkColor,
          }}
        >
          NASJ
        </span>
      </div>

      {showTagline && tagline && (
        <span className="text-[11px] mt-1 leading-snug" style={{ color: subColor }}>
          {tagline}
        </span>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title || 'NASJ Home'}
        className="nasj-logo-btn inline-flex items-center text-start bg-transparent border-0 p-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45116]/40 rounded-lg"
      >
        {lockup}
      </button>
    );
  }

  return lockup;
}
