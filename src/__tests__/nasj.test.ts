import { describe, expect, it } from 'vitest';
import { buildShareableShortUrl, buildShortSlug } from '../lib/cloudBackend';
import {
  buildEnvelopeColorMatrix,
  deriveHarmoniousThemeFromElementColor,
  deriveHeroTextPalette,
  derivePaletteFromHex,
  deriveSealPalette,
  hexToRgb,
} from '../lib/colorTheme';
import { COMMON_INVITE_LOC, OCCASION_I18N } from '../lib/inviteTranslations';
import { CURATED_SONGS, matchCuratedSongs } from '../lib/songLibrary';
import { applyPlanTransition } from '../lib/planTransition';
import { AVAILABLE_LANGUAGES, DEFAULT_LIVE_CONFIG, getDefaultPortraitPosition, type OccasionId } from '../liveConfig';
import { computeGeo } from '../lib/geometry';
import {
  applyCalendarPickerSync,
  applyClockPickerSync,
  applyFirstScheduleTimeSync,
  applyInlineDateSync,
  applyInlineMonthYearSync,
  applyInlineTimeSync,
  buildSyncedDateTimePatch,
} from '../lib/dateSync';
import { diffSingleLangLocalizedEdits, syncMonogramAndSlugFromNames } from '../lib/autoTranslate';
import { buildSupportWhatsAppUrl, getVodafoneCashUssd, PRICING_PACKAGES, TEMPLATE_DEMOS } from '../lib/catalog';

const ALL_LANGS = ['en', 'ar', 'fr', 'de', 'es', 'tr', 'it'] as const;
const ALL_OCCASIONS: OccasionId[] = [
  'wedding',
  'engagement',
  'katb_ketab',
  'birthday',
  'graduation',
  'baby_shower',
  'custom',
];

function relLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

describe('NASJ Classic Editorial Color & Contrast Engine', () => {
  it('keeps hero main & secondary typography high-contrast (>=0.84 lum) over sky photos for all brand & preset themes', () => {
    const themes = ['#182437', '#2D3A2E', '#C45116', '#8B1E32', '#7A5C38', '#4A2C5A'];
    for (const primary of themes) {
      const hero = deriveHeroTextPalette(primary);
      expect(relLuminance(hero.main)).toBeGreaterThanOrEqual(0.9);
      expect(relLuminance(hero.secondary)).toBeGreaterThanOrEqual(0.84);
    }
  });

  it('derives valid 6-char hex palettes and harmonious themes from any element color', () => {
    const pal = derivePaletteFromHex('#182437');
    expect(pal.primary).toBe('#182437');
    expect(pal.primaryDark).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pal.accent).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pal.cardBg).toMatch(/^#[0-9a-f]{6}$/i);

    const harmony = deriveHarmoniousThemeFromElementColor('#F28C45');
    expect(harmony.primary).toMatch(/^#[0-9a-f]{6}$/i);
    expect(relLuminance(harmony.bg)).toBeGreaterThan(0.95);
  });

  it('builds a valid 20-element SVG feColorMatrix for custom envelope themes and null for base olive', () => {
    expect(buildEnvelopeColorMatrix('#2D3A2E')).toBeNull();
    const mat = buildEnvelopeColorMatrix('#182437');
    expect(mat).not.toBeNull();
    expect(mat!.split(/\s+/)).toHaveLength(20);
  });

  it('generates realistic auto and custom wax seal palettes', () => {
    const autoSeal = deriveSealPalette('#182437');
    const goldSeal = deriveSealPalette('#182437', '#E8D5B0');
    expect(relLuminance(autoSeal.baseHex)).toBeGreaterThan(0.75);
    expect(goldSeal.baseHex).toMatch(/^#[0-9a-f]{6}$/i);
  });
});

describe('7-Language Invitation Translation Completeness', () => {
  it('populates every common invitation label in all 7 languages', () => {
    for (const [key, map] of Object.entries(COMMON_INVITE_LOC)) {
      for (const lang of ALL_LANGS) {
        expect(map[lang], `COMMON_INVITE_LOC.${key}.${lang}`).toBeTruthy();
      }
    }
  });

  it('populates every occasion headline, message, venue, schedule & gratitude in all 7 languages', () => {
    for (const occ of ALL_OCCASIONS) {
      const tr = OCCASION_I18N[occ];
      expect(tr).toBeDefined();
      for (const lang of ALL_LANGS) {
        expect(tr.heroKicker[lang], `${occ}.heroKicker.${lang}`).toBeTruthy();
        expect(tr.envelopeHeroFormal[lang], `${occ}.envelopeHeroFormal.${lang}`).toBeTruthy();
        expect(tr.envelopeHeroScript[lang], `${occ}.envelopeHeroScript.${lang}`).toBeTruthy();
        expect(tr.inviteTitle[lang], `${occ}.inviteTitle.${lang}`).toBeTruthy();
        expect(tr.inviteMessage[lang], `${occ}.inviteMessage.${lang}`).toBeTruthy();
        expect(tr.venueName[lang], `${occ}.venueName.${lang}`).toBeTruthy();
        expect(tr.gratitudeTitle[lang], `${occ}.gratitudeTitle.${lang}`).toBeTruthy();
        expect(tr.rsvpMessage[lang], `${occ}.rsvpMessage.${lang}`).toBeTruthy();
      }
    }
  });
});

describe('Egyptian, Arabic & English Cross-Language Song Library', () => {
  it('covers Arabic/Egyptian, Birthday, Graduation, Baby Shower/Sebou, and English categories', () => {
    expect(CURATED_SONGS.length).toBeGreaterThanOrEqual(45);
    expect(matchCuratedSongs('', 'ar').length).toBeGreaterThanOrEqual(25);
    expect(matchCuratedSongs('', 'birthday').length).toBeGreaterThanOrEqual(6);
    expect(matchCuratedSongs('', 'graduation').length).toBeGreaterThanOrEqual(5);
    expect(matchCuratedSongs('', 'baby_shower').length).toBeGreaterThanOrEqual(4);
    expect(matchCuratedSongs('', 'en').length).toBeGreaterThanOrEqual(10);
  });

  it('supports Arabic <-> English cross-language search seamlessly', () => {
    expect(matchCuratedSongs('بيرفكت').some((s) => s.id === 'ed-perfect')).toBe(true);
    expect(matchCuratedSongs('Amr Diab').some((s) => s.artistAr.includes('عمرو دياب'))).toBe(true);
    expect(matchCuratedSongs('عيد ميلاد').some((s) => s.id === 'walid-enzel-ya-gamil')).toBe(true);
    expect(matchCuratedSongs('عيد ميلاد').some((s) => s.id === 'stevie-happy-birthday')).toBe(true);
    expect(matchCuratedSongs('حلقاتك').some((s) => s.id === 'shadia-halaatak')).toBe(true);
    expect(matchCuratedSongs('Shadia').some((s) => s.id === 'shadia-halaatak')).toBe(true);
  });
});

describe('Cloud Short-Link Slug Generator', () => {
  it('generates clean URL-safe short slugs with order suffix and /i/:slug production share URLs for WhatsApp OG previews', () => {
    const slug = buildShortSlug('Karim & Nour!!', 'INV-AB4821');
    expect(slug).toBe('karim-nour-4821');
    expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(buildShareableShortUrl('https://nasj-seven.vercel.app', slug)).toBe(
      'https://nasj-seven.vercel.app/i/karim-nour-4821',
    );
    expect(buildShareableShortUrl('http://localhost:5174', slug)).toBe(
      'http://localhost:5174/?i=karim-nour-4821',
    );
  });
});

describe('Plan Integrity & Lossless Upgrade Transitions', () => {
  it('preserves exact Basic (499 EGP) and VIP (899 EGP) pricing packages and all 7 templates', () => {
    expect(PRICING_PACKAGES).toHaveLength(2);
    expect(PRICING_PACKAGES.find((p) => p.id === 'basic')?.priceEgp).toBe(499);
    expect(PRICING_PACKAGES.find((p) => p.id === 'vip')?.priceEgp).toBe(899);
    expect(TEMPLATE_DEMOS).toHaveLength(7);
  });

  it('preserves 100% of shared user customizations when upgrading from Basic to VIP', () => {
    const customizedBasic = {
      ...DEFAULT_LIVE_CONFIG,
      plan: 'basic' as const,
      occasion: 'engagement' as const,
      languages: [AVAILABLE_LANGUAGES[1]], // Arabic single language
      groom: { ...DEFAULT_LIVE_CONFIG.groom, ar: 'عمر', en: 'Omar' },
      bride: { ...DEFAULT_LIVE_CONFIG.bride, ar: 'سلمى', en: 'Salma' },
      venueName: { ...DEFAULT_LIVE_CONFIG.venueName, ar: 'قاعة النيل الملكية', en: 'Royal Nile Hall' },
      eventDateISO: '2027-06-15T19:30:00+02:00',
      portraitUrl: 'https://cdn.example.com/custom-cover.jpg',
      portraitPosition: { x: 50, y: 42, zoom: 1.15 },
      theme: { ...DEFAULT_LIVE_CONFIG.theme, primary: '#182437', bg: '#faf7f2' },
      fonts: { ...DEFAULT_LIVE_CONFIG.fonts, arabic: "'Amiri', serif" },
      elementStyles: { 'hero.names': { color: '#C45116', scale: 1.1 } },
      music: { ...DEFAULT_LIVE_CONFIG.music, enabled: false },
    };

    const upgraded = applyPlanTransition(customizedBasic, 'vip');
    expect(upgraded.plan).toBe('vip');
    expect(upgraded.music.enabled).toBe(true);
    expect(upgraded.occasion).toBe('engagement');
    expect(upgraded.groom.ar).toBe('عمر');
    expect(upgraded.bride.ar).toBe('سلمى');
    expect(upgraded.venueName.ar).toBe('قاعة النيل الملكية');
    expect(upgraded.eventDateISO).toBe('2027-06-15T19:30:00+02:00');
    expect(upgraded.portraitUrl).toBe('https://cdn.example.com/custom-cover.jpg');
    expect(upgraded.portraitPosition?.y).toBe(42);
    expect(upgraded.portraitPosition?.zoom).toBe(1.15);
    expect(upgraded.theme.primary).toBe('#182437');
    expect(upgraded.theme.bg).toBe('#faf7f2');
    expect(upgraded.fonts.arabic).toBe("'Amiri', serif");
    expect(upgraded.elementStyles['hero.names']?.color).toBe('#C45116');
    expect(upgraded.languages[0].code).toBe('ar');
  });

  it('enforces single language and disabled music when switching to Basic without losing shared edits', () => {
    const vipWithEdits = {
      ...DEFAULT_LIVE_CONFIG,
      plan: 'vip' as const,
      languages: [AVAILABLE_LANGUAGES[1], AVAILABLE_LANGUAGES[0]],
      groom: { ...DEFAULT_LIVE_CONFIG.groom, ar: 'طارق' },
      music: { ...DEFAULT_LIVE_CONFIG.music, enabled: true },
    };

    const downgraded = applyPlanTransition(vipWithEdits, 'basic');
    expect(downgraded.plan).toBe('basic');
    expect(downgraded.languages).toHaveLength(1);
    expect(downgraded.languages[0].code).toBe('ar');
    expect(downgraded.music.enabled).toBe(false);
    expect(downgraded.groom.ar).toBe('طارق');
  });

  it('enforces "دعوة + النوع + اللون" naming format, valid portrait headroom framing, and valid wallet USSD across all 7 templates', () => {
    for (const tpl of TEMPLATE_DEMOS) {
      expect(tpl.names.ar.startsWith('دعوة '), tpl.id).toBe(true);
      expect(tpl.names.en.endsWith('Invitation'), tpl.id).toBe(true);
      const pos = getDefaultPortraitPosition(tpl.occasion);
      expect(pos.y).toBeGreaterThanOrEqual(20);
      expect(pos.y).toBeLessThanOrEqual(50);
    }
    expect(getVodafoneCashUssd(899)).toMatch(/^tel:\*9\*7\*\d+\*899%23$/);
    expect(buildSupportWhatsAppUrl('مرحباً')).toMatch(/^https:\/\/api\.whatsapp\.com\/send\?phone=201099561048&text=/);
  });

  it('keeps envelope geometry safely inside short landscape phone viewports without bottom clipping', () => {
    const land = computeGeo({ vw: 844, vh: 270 });
    expect(land.H).toBeLessThanOrEqual(270);
    expect(land.W).toBeLessThanOrEqual(844);
    expect(land.ctaTop).toBeLessThan(land.H);
  });

  it('synchronizes date & time edits across Hero, Countdown, Calendar, Month/Year, Venue, and all 7 languages', () => {
    const patch = buildSyncedDateTimePatch('2027-05-22T20:30');
    expect(patch).not.toBeNull();
    expect(patch!.calendar).toEqual({ year: 2027, monthIndex: 4, day: 22 });
    expect(patch!.eventDateISO).toMatch(/^2027-05-22T20:30:00[+-]\d{2}:\d{2}$/);
    expect(patch!.monthYear?.ar).toBe('مايو ٢٠٢٧');
    expect(patch!.monthYear?.en).toBe('May 2027');
    expect(patch!.heroDate?.ar).toContain('٢٢ مايو ٢٠٢٧');
    expect(patch!.displayDate?.ar).toBe(patch!.heroDate?.ar);
    expect(patch!.venueDate?.ar).toBe(patch!.heroDate?.ar);
    expect(patch!.displayTime?.ar).toBe('الساعة ٨:٣٠ مساءً');
    expect(patch!.displayTime?.en).toBe('8:30 PM');

    const inlineSynced = applyInlineDateSync(DEFAULT_LIVE_CONFIG, 'ar', 'الجمعة، ٢٥ يونيو ٢٠٢٧');
    expect(inlineSynced.calendar).toEqual({ year: 2027, monthIndex: 5, day: 25 });
    expect(inlineSynced.monthYear.ar).toBe('يونيو ٢٠٢٧');
    expect(inlineSynced.heroDate.ar).toBe('الجمعة، ٢٥ يونيو ٢٠٢٧');
    expect(inlineSynced.displayDate.ar).toBe('الجمعة، ٢٥ يونيو ٢٠٢٧');
    expect(inlineSynced.venueDate.ar).toBe('الجمعة، ٢٥ يونيو ٢٠٢٧');
    expect(inlineSynced.heroDate.en).toContain('June 25, 2027');
    expect(inlineSynced.eventDateISO.startsWith('2027-06-25T')).toBe(true);

    // Year 2030 edited in Calendar Month & Year OR spaced slash format updates Countdown & all dates to 2030!
    const year2030Month = applyInlineMonthYearSync(DEFAULT_LIVE_CONFIG, 'ar', 'سبتمبر ٢٠٣٠');
    expect(year2030Month.calendar.year).toBe(2030);
    expect(year2030Month.eventDateISO.startsWith('2030-09-')).toBe(true);
    expect(year2030Month.heroDate.ar).toContain('٢٠٣٠');
    expect(year2030Month.heroDate.en).toContain('2030');

    const spaced2030 = applyInlineDateSync(DEFAULT_LIVE_CONFIG, 'ar', '18 / 9 / 2030');
    expect(spaced2030.calendar).toEqual({ year: 2030, monthIndex: 8, day: 18 });
    expect(spaced2030.eventDateISO.startsWith('2030-09-18T')).toBe(true);

    // Inline time edit updates Countdown ISO time and all 7 languages
    const timeSynced = applyInlineTimeSync(DEFAULT_LIVE_CONFIG, 'ar', 'الساعة ٩:٠٠ مساءً');
    expect(timeSynced.eventDateISO).toContain('T21:00:00');
    expect(timeSynced.displayTime.en).toBe('9:00 PM');

    // Auto-translate diff detector triggers strictly on single-language edits
    const singleEditNext = {
      ...DEFAULT_LIVE_CONFIG,
      groom: { ...DEFAULT_LIVE_CONFIG.groom, ar: 'أحمد' },
    };
    const edits = diffSingleLangLocalizedEdits(DEFAULT_LIVE_CONFIG, singleEditNext);
    expect(edits).toHaveLength(1);
    expect(edits[0].srcLang).toBe('ar');
    expect(edits[0].value).toBe('أحمد');
    expect(edits[0].targetLangs).toContain('en');

    // Open future years (e.g. 2050, 2100) and MM/YYYY calculate accurately without 20xx cap
    const year2100 = applyInlineDateSync(DEFAULT_LIVE_CONFIG, 'en', '15/10/2100');
    expect(year2100.calendar).toEqual({ year: 2100, monthIndex: 9, day: 15 });
    expect(year2100.eventDateISO.startsWith('2100-10-15T')).toBe(true);

    const mmYyyy = applyInlineMonthYearSync(DEFAULT_LIVE_CONFIG, 'en', '11/2045');
    expect(mmYyyy.calendar.year).toBe(2045);
    expect(mmYyyy.calendar.monthIndex).toBe(10);

    // First schedule slot time syncs back to Venue Time & Countdown
    const schedSync = applyFirstScheduleTimeSync(DEFAULT_LIVE_CONFIG, '9:15', 'مساءً');
    expect(schedSync.eventDateISO).toContain('T21:15:00');
    expect(schedSync.displayTime.en).toBe('9:15 PM');

    // Name changes auto-sync Wax Seal / Card Monogram initials & share slug
    const renamed = syncMonogramAndSlugFromNames(DEFAULT_LIVE_CONFIG, {
      ...DEFAULT_LIVE_CONFIG,
      groom: { ...DEFAULT_LIVE_CONFIG.groom, en: 'Ahmed' },
      bride: { ...DEFAULT_LIVE_CONFIG.bride, en: 'Aya' },
    });
    expect(renamed.monogramLeft).toBe('A');
    expect(renamed.monogramRight).toBe('A');
    expect(renamed.slug).toBe('ahmed-aya');

    // Interactive Calendar & Clock pickers sync exact year/month/day + hour/min/sec/AM-PM
    const pickedDate = applyCalendarPickerSync(DEFAULT_LIVE_CONFIG, { year: 2030, monthIndex: 11, day: 25 });
    expect(pickedDate.calendar).toEqual({ year: 2030, monthIndex: 11, day: 25 });
    expect(pickedDate.eventDateISO.startsWith('2030-12-25T')).toBe(true);
    expect(pickedDate.monthYear.ar).toBe('ديسمبر ٢٠٣٠');
    expect(pickedDate.heroDate.en).toContain('December 25, 2030');

    const pickedClock = applyClockPickerSync(pickedDate, { hours24: 21, minutes: 45, seconds: 30 });
    expect(pickedClock.eventDateISO).toContain('T21:45:30');
    expect(pickedClock.displayTime.ar).toBe('الساعة ٩:٤٥:٣٠ مساءً');
    expect(pickedClock.displayTime.en).toBe('9:45:30 PM');
    expect(pickedClock.schedule[0].time).toBe('9:45:30');
  });
});
