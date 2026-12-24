import { describe, expect, it } from 'vitest';
import { buildShortSlug } from '../lib/cloudBackend';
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
import type { OccasionId } from '../liveConfig';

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
  it('generates clean URL-safe short slugs with order suffix', () => {
    const slug = buildShortSlug('Karim & Nour!!', 'INV-AB4821');
    expect(slug).toBe('karim-nour-4821');
    expect(slug).toMatch(/^[a-z0-9-]+$/);
  });
});
