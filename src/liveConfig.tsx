import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import babyShowerCover from './assets/occasions/baby_shower.jpg';
import birthdayCover from './assets/occasions/birthday.jpg';
import customCover from './assets/occasions/custom.jpg';
import engagementCover from './assets/occasions/engagement.jpg';
import graduationCover from './assets/occasions/graduation.jpg';
import katbKetabCover from './assets/occasions/katb_ketab.jpg';
import weddingCover from './assets/occasions/wedding.jpg';
import { buildInvitationFaviconDataUrl, setDocumentFavicon } from './lib/favicon';
import { scheduleAutoTranslations, syncMonogramAndSlugFromNames } from './lib/autoTranslate';
import { extractShortSlugFromLocation, fetchPublishedInvitation } from './lib/cloudBackend';
import { COMMON_INVITE_LOC, OCCASION_I18N } from './lib/inviteTranslations';
import { applyLiveThemeToDom } from './lib/liveDomTheme';
import type { GlyphName } from './components/Ornaments';

export type PlanTier = 'basic' | 'vip';
export type LocalizedText = Record<string, string>;

export interface LanguageOption {
  code: string;
  name: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const AVAILABLE_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'ar', name: 'العربية (Arabic)', shortLabel: 'ع', dir: 'rtl' },
  { code: 'fr', name: 'Français (French)', shortLabel: 'FR', dir: 'ltr' },
  { code: 'de', name: 'Deutsch (German)', shortLabel: 'DE', dir: 'ltr' },
  { code: 'es', name: 'Español (Spanish)', shortLabel: 'ES', dir: 'ltr' },
  { code: 'tr', name: 'Türkçe (Turkish)', shortLabel: 'TR', dir: 'ltr' },
  { code: 'it', name: 'Italiano (Italian)', shortLabel: 'IT', dir: 'ltr' },
];

export interface CountryDialCode {
  iso: string;
  name: string;
  dial: string;
  flag: string;
}

export const COUNTRY_CODES: CountryDialCode[] = [
  { iso: 'EG', name: 'Egypt (مصر)', dial: '20', flag: '🇪🇬' },
  { iso: 'SA', name: 'Saudi Arabia (السعودية)', dial: '966', flag: '🇸🇦' },
  { iso: 'AE', name: 'UAE (الإمارات)', dial: '971', flag: '🇦🇪' },
  { iso: 'KW', name: 'Kuwait (الكويت)', dial: '965', flag: '🇰🇼' },
  { iso: 'QA', name: 'Qatar (قطر)', dial: '974', flag: '🇶🇦' },
  { iso: 'BH', name: 'Bahrain (البحرين)', dial: '973', flag: '🇧🇭' },
  { iso: 'OM', name: 'Oman (عُمان)', dial: '968', flag: '🇴🇲' },
  { iso: 'JO', name: 'Jordan (الأردن)', dial: '962', flag: '🇯🇴' },
  { iso: 'LB', name: 'Lebanon (لبنان)', dial: '961', flag: '🇱🇧' },
  { iso: 'PS', name: 'Palestine (فلسطين)', dial: '970', flag: '🇵🇸' },
  { iso: 'IQ', name: 'Iraq (العراق)', dial: '964', flag: '🇮🇶' },
  { iso: 'SY', name: 'Syria (سوريا)', dial: '963', flag: '🇸🇾' },
  { iso: 'MA', name: 'Morocco (المغرب)', dial: '212', flag: '🇲🇦' },
  { iso: 'TN', name: 'Tunisia (تونس)', dial: '216', flag: '🇹🇳' },
  { iso: 'DZ', name: 'Algeria (الجزائر)', dial: '213', flag: '🇩🇿' },
  { iso: 'LY', name: 'Libya (ليبيا)', dial: '218', flag: '🇱🇾' },
  { iso: 'SD', name: 'Sudan (السودان)', dial: '249', flag: '🇸🇩' },
  { iso: 'YE', name: 'Yemen (اليمن)', dial: '967', flag: '🇾🇪' },
  { iso: 'TR', name: 'Turkey (تركيا)', dial: '90', flag: '🇹🇷' },
  { iso: 'US', name: 'United States / Canada', dial: '1', flag: '🇺🇸' },
  { iso: 'GB', name: 'United Kingdom', dial: '44', flag: '🇬🇧' },
  { iso: 'FR', name: 'France', dial: '33', flag: '🇫🇷' },
  { iso: 'DE', name: 'Germany', dial: '49', flag: '🇩🇪' },
  { iso: 'IT', name: 'Italy', dial: '39', flag: '🇮🇹' },
  { iso: 'ES', name: 'Spain', dial: '34', flag: '🇪🇸' },
  { iso: 'AU', name: 'Australia', dial: '61', flag: '🇦🇺' },
];

export const FONT_OPTIONS = [
  { label: 'Default (Theme)', value: '' },
  { label: 'Cormorant Garamond', value: "'Cormorant Garamond', Georgia, serif" },
  { label: 'Playfair Display', value: "'Playfair Display', Georgia, serif" },
  { label: 'Cinzel', value: "'Cinzel', Georgia, serif" },
  { label: 'Dancing Script', value: "'Dancing Script', cursive" },
  { label: 'Amiri (Arabic Classic)', value: "'Amiri', serif" },
  { label: 'El Messiri (Arabic Modern)', value: "'El Messiri', sans-serif" },
  { label: 'Aref Ruqaa (Arabic Calligraphy)', value: "'Aref Ruqaa', serif" },
  { label: 'Cairo (Arabic Clean)', value: "'Cairo', sans-serif" },
  { label: 'Tajawal (Arabic Soft)', value: "'Tajawal', sans-serif" },
];

export type OccasionId = 'wedding' | 'engagement' | 'katb_ketab' | 'birthday' | 'graduation' | 'baby_shower' | 'custom';

export const OCCASION_COVER_IMAGES: Record<OccasionId, string> = {
  wedding: weddingCover,
  engagement: engagementCover,
  katb_ketab: katbKetabCover,
  birthday: birthdayCover,
  graduation: graduationCover,
  baby_shower: babyShowerCover,
  custom: customCover,
};

export function getOccasionCoverImage(occasion: OccasionId): string {
  return OCCASION_COVER_IMAGES[occasion] || weddingCover;
}

export interface LiveScheduleItem {
  id: string;
  time: string;
  meridiem: LocalizedText;
  title: LocalizedText;
  note: LocalizedText;
}

export interface DressCodeSwatch {
  color: string;
  label: LocalizedText;
}

export interface DressCodeGroup {
  text: LocalizedText;
  swatches: DressCodeSwatch[];
}

export interface LiveMomentItem {
  id: string;
  icon: GlyphName;
  title: LocalizedText;
  text: LocalizedText;
  dressCode?: DressCodeGroup[];
}

export interface CustomSectionCard {
  id: string;
  icon?: GlyphName;
  title: LocalizedText;
  text: LocalizedText;
}

export interface CustomSection {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  cards: CustomSectionCard[];
}

export interface ElementStyleOverride {
  color?: string;
  fontFamily?: string;
  hidden?: boolean;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
}

export interface SectionVisibility {
  intro: boolean;
  countdown: boolean;
  calendar: boolean;
  schedule: boolean;
  venue: boolean;
  guidelines: boolean;
  gratitude: boolean;
}

export interface OccasionPreset {
  id: OccasionId;
  label: string;
  slug: string;
  showCoupleNames: boolean;
  monogramLeft: string;
  monogramRight: string;
  groom: LocalizedText;
  bride: LocalizedText;
  coupleAmpersand?: LocalizedText;
  heroKicker: LocalizedText;
  heroDate: LocalizedText;
  envelopeHeroFormal: LocalizedText;
  envelopeHeroScript: LocalizedText;
  inviteTitle: LocalizedText;
  inviteSalutation: LocalizedText;
  inviteMessage: LocalizedText;
  showBismillah: boolean;
  showVerse: boolean;
  eventDateISO: string;
  calendar: { year: number; monthIndex: number; day: number };
  monthYear: LocalizedText;
  displayDate: LocalizedText;
  venueDate: LocalizedText;
  displayTime: LocalizedText;
  countdownKicker: LocalizedText;
  countdownTitle: LocalizedText;
  countdownSubtitle: LocalizedText;
  scheduleTitle: LocalizedText;
  schedule: LiveScheduleItem[];
  venueTitle: LocalizedText;
  venueName: LocalizedText;
  momentsTitle: LocalizedText;
  momentsSubtitle: LocalizedText;
  moments: LiveMomentItem[];
  gratitudeTitle: LocalizedText;
  gratitudeText: LocalizedText;
  rsvpMessage: LocalizedText;
  defaultMusic: {
    title: string;
    artist: string;
    searchTerm: string;
    useBundledDefault?: boolean;
  };
}

interface PresetSeed {
  id: OccasionId;
  label: string;
  slug: string;
  showCoupleNames: boolean;
  monogramLeft: string;
  monogramRight: string;
  groom: LocalizedText;
  bride: LocalizedText;
  heroDate: LocalizedText;
  showBismillah: boolean;
  showVerse: boolean;
  eventDateISO: string;
  calendar: { year: number; monthIndex: number; day: number };
  scheduleTimes: string[];
  momentIcons: GlyphName[];
  dressCodeColors: string[][];
  defaultMusic: OccasionPreset['defaultMusic'];
}

function hydratePreset(seed: PresetSeed): OccasionPreset {
  const tr = OCCASION_I18N[seed.id];
  const schedule: LiveScheduleItem[] = tr.scheduleItems.map((it, idx) => ({
    id: `sched-${idx + 1}`,
    time: seed.scheduleTimes[idx] || '7:00',
    meridiem: { ...it.meridiem },
    title: { ...it.title },
    note: { ...it.note },
  }));

  const moments: LiveMomentItem[] = tr.momentItems.map((m, idx) => ({
    id: `mom-${idx + 1}`,
    icon: seed.momentIcons[idx] || 'sparkles',
    title: { ...m.title },
    text: { ...m.text },
    ...(m.dressCode
      ? {
          dressCode: m.dressCode.map((g, gi) => ({
            text: { ...g.text },
            swatches: g.swatches.map((lbl, si) => ({
              color: seed.dressCodeColors[gi]?.[si] || '#2D3A2E',
              label: { ...lbl },
            })),
          })),
        }
      : {}),
  }));

  return {
    id: seed.id,
    label: seed.label,
    slug: seed.slug,
    showCoupleNames: seed.showCoupleNames,
    monogramLeft: seed.monogramLeft,
    monogramRight: seed.monogramRight,
    groom: seed.groom,
    bride: seed.bride,
    heroKicker: tr.heroKicker,
    heroDate: seed.heroDate,
    envelopeHeroFormal: tr.envelopeHeroFormal,
    envelopeHeroScript: tr.envelopeHeroScript,
    inviteTitle: tr.inviteTitle,
    inviteSalutation: tr.inviteSalutation,
    inviteMessage: tr.inviteMessage,
    showBismillah: seed.showBismillah,
    showVerse: seed.showVerse,
    eventDateISO: seed.eventDateISO,
    calendar: seed.calendar,
    monthYear: tr.monthYear,
    displayDate: tr.displayDate,
    venueDate: tr.venueDate,
    displayTime: tr.displayTime,
    countdownKicker: tr.countdownKicker,
    countdownTitle: tr.countdownTitle,
    countdownSubtitle: tr.countdownSubtitle,
    scheduleTitle: tr.scheduleTitle,
    schedule,
    venueTitle: tr.venueTitle,
    venueName: tr.venueName,
    momentsTitle: tr.momentsTitle,
    momentsSubtitle: tr.momentsSubtitle,
    moments,
    gratitudeTitle: tr.gratitudeTitle,
    gratitudeText: tr.gratitudeText,
    rsvpMessage: tr.rsvpMessage,
    defaultMusic: seed.defaultMusic,
  };
}

const PRESET_SEEDS: PresetSeed[] = [
  {
    id: 'wedding',
    label: 'Wedding / زفاف',
    slug: 'karim-nour',
    showCoupleNames: true,
    monogramLeft: 'K',
    monogramRight: 'N',
    groom: { en: 'Karim', ar: 'كريم', fr: 'Karim', de: 'Karim', es: 'Karim', tr: 'Karim', it: 'Karim' },
    bride: { en: 'Nour', ar: 'نور', fr: 'Nour', de: 'Nour', es: 'Nour', tr: 'Nour', it: 'Nour' },
    heroDate: {
      en: '18 · 09 · 2027',
      ar: '١٨ سبتمبر ٢٠٢٧',
      fr: '18 · 09 · 2027',
      de: '18 · 09 · 2027',
      es: '18 · 09 · 2027',
      tr: '18 · 09 · 2027',
      it: '18 · 09 · 2027',
    },
    showBismillah: true,
    showVerse: true,
    eventDateISO: '2027-09-18T19:00:00+02:00',
    calendar: { year: 2027, monthIndex: 8, day: 18 },
    scheduleTimes: ['6:00', '7:00'],
    momentIcons: ['rings', 'dresscode', 'music'],
    dressCodeColors: [
      ['#4A5D30', '#6D1A2B'],
      ['#1B1B1B', '#7D8287'],
    ],
    defaultMusic: { title: 'Perfect', artist: 'Ed Sheeran', searchTerm: 'Ed Sheeran Perfect', useBundledDefault: true },
  },
  {
    id: 'engagement',
    label: 'Engagement / خطوبة',
    slug: 'youssef-salma',
    showCoupleNames: true,
    monogramLeft: 'Y',
    monogramRight: 'S',
    groom: { en: 'Youssef', ar: 'يوسف', fr: 'Youssef', de: 'Youssef', es: 'Youssef', tr: 'Youssef', it: 'Youssef' },
    bride: { en: 'Salma', ar: 'سلمى', fr: 'Salma', de: 'Salma', es: 'Salma', tr: 'Salma', it: 'Salma' },
    heroDate: {
      en: '24 · 10 · 2027',
      ar: '٢٤ أكتوبر ٢٠٢٧',
      fr: '24 · 10 · 2027',
      de: '24 · 10 · 2027',
      es: '24 · 10 · 2027',
      tr: '24 · 10 · 2027',
      it: '24 · 10 · 2027',
    },
    showBismillah: true,
    showVerse: true,
    eventDateISO: '2027-10-24T19:30:00+02:00',
    calendar: { year: 2027, monthIndex: 9, day: 24 },
    scheduleTimes: ['7:30', '8:30'],
    momentIcons: ['rings', 'dresscode', 'music'],
    dressCodeColors: [['#6B1D2F', '#C5A880']],
    defaultMusic: { title: 'All of Me', artist: 'John Legend', searchTerm: 'John Legend All of Me' },
  },
  {
    id: 'katb_ketab',
    label: 'Marriage Contract / كتب كتاب',
    slug: 'omar-mariam',
    showCoupleNames: true,
    monogramLeft: 'O',
    monogramRight: 'M',
    groom: { en: 'Omar', ar: 'عمر', fr: 'Omar', de: 'Omar', es: 'Omar', tr: 'Omar', it: 'Omar' },
    bride: { en: 'Mariam', ar: 'مريم', fr: 'Mariam', de: 'Mariam', es: 'Mariam', tr: 'Mariam', it: 'Mariam' },
    heroDate: {
      en: '05 · 11 · 2027',
      ar: '٥ نوفمبر ٢٠٢٧',
      fr: '05 · 11 · 2027',
      de: '05 · 11 · 2027',
      es: '05 · 11 · 2027',
      tr: '05 · 11 · 2027',
      it: '05 · 11 · 2027',
    },
    showBismillah: true,
    showVerse: true,
    eventDateISO: '2027-11-05T16:30:00+02:00',
    calendar: { year: 2027, monthIndex: 10, day: 5 },
    scheduleTimes: ['4:30', '5:15'],
    momentIcons: ['rings', 'dresscode', 'sparkles'],
    dressCodeColors: [['#7A5C38', '#E8DFD1']],
    defaultMusic: { title: 'Baraka Allahu Lakuma', artist: 'Maher Zain', searchTerm: 'Maher Zain Baraka Allahu Lakuma' },
  },
  {
    id: 'birthday',
    label: 'Birthday / عيد ميلاد',
    slug: 'laila-birthday',
    showCoupleNames: false,
    monogramLeft: 'L',
    monogramRight: '',
    groom: {
      en: 'Laila’s 25th',
      ar: 'عيد ميلاد ليلى',
      fr: 'Les 25 ans de Laila',
      de: 'Lailas 25. Geburtstag',
      es: 'Los 25 de Laila',
      tr: 'Laila’nın 25. Yaşı',
      it: 'I 25 Anni di Laila',
    },
    bride: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' },
    heroDate: {
      en: '12 · 12 · 2027',
      ar: '١٢ ديسمبر ٢٠٢٧',
      fr: '12 · 12 · 2027',
      de: '12 · 12 · 2027',
      es: '12 · 12 · 2027',
      tr: '12 · 12 · 2027',
      it: '12 · 12 · 2027',
    },
    showBismillah: false,
    showVerse: false,
    eventDateISO: '2027-12-12T20:00:00+02:00',
    calendar: { year: 2027, monthIndex: 11, day: 12 },
    scheduleTimes: ['8:00', '9:30'],
    momentIcons: ['cake', 'dresscode', 'music'],
    dressCodeColors: [['#1B1B1B', '#C8A252']],
    defaultMusic: { title: 'Happy Birthday', artist: 'Stevie Wonder', searchTerm: 'Stevie Wonder Happy Birthday' },
  },
  {
    id: 'graduation',
    label: 'Graduation / تخرج',
    slug: 'seif-graduation',
    showCoupleNames: false,
    monogramLeft: 'S',
    monogramRight: '',
    groom: {
      en: 'Seif · Class of 2027',
      ar: 'سيف · دفعة ٢٠٢٧',
      fr: 'Seif · Promo 2027',
      de: 'Seif · Jahrgang 2027',
      es: 'Seif · Promoción 2027',
      tr: 'Seif · 2027 Mezunu',
      it: 'Seif · Classe 2027',
    },
    bride: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' },
    heroDate: {
      en: '10 · 07 · 2027',
      ar: '١٠ يوليو ٢٠٢٧',
      fr: '10 · 07 · 2027',
      de: '10 · 07 · 2027',
      es: '10 · 07 · 2027',
      tr: '10 · 07 · 2027',
      it: '10 · 07 · 2027',
    },
    showBismillah: false,
    showVerse: false,
    eventDateISO: '2027-07-10T18:30:00+02:00',
    calendar: { year: 2027, monthIndex: 6, day: 10 },
    scheduleTimes: ['6:30', '8:00'],
    momentIcons: ['gradcap', 'dresscode', 'music'],
    dressCodeColors: [['#1B2A4A', '#C5A059']],
    defaultMusic: { title: 'Unstoppable', artist: 'Sia', searchTerm: 'Sia Unstoppable' },
  },
  {
    id: 'baby_shower',
    label: 'Baby Shower / سبوع',
    slug: 'baby-adam',
    showCoupleNames: false,
    monogramLeft: 'A',
    monogramRight: '',
    groom: {
      en: 'Baby Adam',
      ar: 'المولود آدم',
      fr: 'Bébé Adam',
      de: 'Baby Adam',
      es: 'Bebé Adam',
      tr: 'Bebek Adam',
      it: 'Piccolo Adam',
    },
    bride: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' },
    heroDate: {
      en: '15 · 08 · 2027',
      ar: '١٥ أغسطس ٢٠٢٧',
      fr: '15 · 08 · 2027',
      de: '15 · 08 · 2027',
      es: '15 · 08 · 2027',
      tr: '15 · 08 · 2027',
      it: '15 · 08 · 2027',
    },
    showBismillah: true,
    showVerse: false,
    eventDateISO: '2027-08-15T17:00:00+02:00',
    calendar: { year: 2027, monthIndex: 7, day: 15 },
    scheduleTimes: ['5:00', '6:30'],
    momentIcons: ['baby', 'dresscode', 'music'],
    dressCodeColors: [['#8A9A86', '#E8DFD1']],
    defaultMusic: { title: 'Isn’t She Lovely', artist: 'Stevie Wonder', searchTerm: 'Stevie Wonder Isnt She Lovely' },
  },
  {
    id: 'custom',
    label: 'Custom Event / مناسبة خاصة',
    slug: 'annual-gala',
    showCoupleNames: false,
    monogramLeft: 'G',
    monogramRight: '',
    groom: {
      en: 'Annual Gala Night',
      ar: 'حفل العشاء السنوي',
      fr: 'Soirée de Gala Annuelle',
      de: 'Jährlicher Gala-Abend',
      es: 'Noche de Gala Anual',
      tr: 'Yıllık Gala Gecesi',
      it: 'Serata di Gala Annuale',
    },
    bride: { en: '', ar: '', fr: '', de: '', es: '', tr: '', it: '' },
    heroDate: {
      en: '20 · 11 · 2027',
      ar: '٢٠ نوفمبر ٢٠٢٧',
      fr: '20 · 11 · 2027',
      de: '20 · 11 · 2027',
      es: '20 · 11 · 2027',
      tr: '20 · 11 · 2027',
      it: '20 · 11 · 2027',
    },
    showBismillah: false,
    showVerse: false,
    eventDateISO: '2027-11-20T20:00:00+02:00',
    calendar: { year: 2027, monthIndex: 10, day: 20 },
    scheduleTimes: ['8:00', '9:00'],
    momentIcons: ['sparkles', 'dresscode', 'music'],
    dressCodeColors: [['#1B1B1B', '#2D3A2E']],
    defaultMusic: { title: 'A Thousand Years (Piano)', artist: 'The Piano Guys', searchTerm: 'The Piano Guys A Thousand Years' },
  },
];

export const OCCASION_PRESETS: OccasionPreset[] = PRESET_SEEDS.map(hydratePreset);

export async function fetchOccasionDefaultAudioUrl(occasionId: OccasionId): Promise<string> {
  const preset = OCCASION_PRESETS.find((o) => o.id === occasionId);
  if (!preset || preset.defaultMusic.useBundledDefault) return '';
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(preset.defaultMusic.searchTerm)}&media=music&entity=song&limit=1`,
    );
    if (!res.ok) return '';
    const data = (await res.json()) as { results?: Array<{ previewUrl?: string }> };
    return data.results?.[0]?.previewUrl || '';
  } catch {
    return '';
  }
}

export function getDefaultPortraitPosition(_occasionId?: OccasionId): { x: number; y: number; zoom: number } {
  return { x: 50, y: 38, zoom: 1 };
}

export function buildOccasionPatch(occasionId: OccasionId): Partial<LiveConfig> {
  const preset = OCCASION_PRESETS.find((o) => o.id === occasionId) || OCCASION_PRESETS[0];
  return {
    occasion: preset.id,
    slug: preset.slug,
    showCoupleAmpersand: preset.showCoupleNames,
    monogramLeft: preset.monogramLeft,
    monogramRight: preset.monogramRight,
    groom: { ...preset.groom },
    bride: { ...preset.bride },
    heroKicker: { ...preset.heroKicker },
    heroDate: { ...preset.heroDate },
    envelopeHeroFormal: { ...preset.envelopeHeroFormal },
    envelopeHeroScript: { ...preset.envelopeHeroScript },
    inviteTitle: { ...preset.inviteTitle },
    inviteSalutation: { ...preset.inviteSalutation },
    inviteMessage: { ...preset.inviteMessage },
    showBismillah: preset.showBismillah,
    showVerse: preset.showVerse,
    eventDateISO: preset.eventDateISO,
    calendar: { ...preset.calendar },
    monthYear: { ...preset.monthYear },
    displayDate: { ...preset.displayDate },
    venueDate: { ...preset.venueDate },
    displayTime: { ...preset.displayTime },
    countdownKicker: { ...preset.countdownKicker },
    countdownTitle: { ...preset.countdownTitle },
    countdownSubtitle: { ...preset.countdownSubtitle },
    scheduleTitle: { ...preset.scheduleTitle },
    schedule: preset.schedule.map((item) => ({
      ...item,
      meridiem: { ...item.meridiem },
      title: { ...item.title },
      note: { ...item.note },
    })),
    venueTitle: { ...preset.venueTitle },
    venueName: { ...preset.venueName },
    momentsTitle: { ...preset.momentsTitle },
    momentsSubtitle: { ...preset.momentsSubtitle },
    moments: preset.moments.map((m) => ({
      ...m,
      title: { ...m.title },
      text: { ...m.text },
      dressCode: m.dressCode?.map((g) => ({
        text: { ...g.text },
        swatches: g.swatches.map((s) => ({ color: s.color, label: { ...s.label } })),
      })),
    })),
    gratitudeTitle: { ...preset.gratitudeTitle },
    gratitudeText: { ...preset.gratitudeText },
    rsvpMessage: { ...preset.rsvpMessage },
    music: {
      enabled: true,
      title: preset.defaultMusic.title,
      artist: preset.defaultMusic.artist,
      url: '',
    },
    portraitUrl: '',
    ogImageUrl: '',
    portraitPosition: getDefaultPortraitPosition(preset.id),
  };
}

export interface LiveConfig {
  slug: string;
  plan: PlanTier;
  occasion: OccasionId;
  showCoupleAmpersand: boolean;
  languages: LanguageOption[];
  monogramLeft: string;
  monogramRight: string;
  envelopeCta: LocalizedText;
  envelopeHeroFormal: LocalizedText;
  envelopeHeroScript: LocalizedText;
  groom: LocalizedText;
  bride: LocalizedText;
  coupleAmpersand: LocalizedText;
  heroKicker: LocalizedText;
  heroDate: LocalizedText;
  inviteTitle: LocalizedText;
  inviteSalutation: LocalizedText;
  inviteMessage: LocalizedText;
  showBismillah: boolean;
  bismillahText: string;
  showVerse: boolean;
  verse: string;
  verseRef: string;
  eventDateISO: string;
  timezone: string;
  calendar: { year: number; monthIndex: number; day: number };
  monthYear: LocalizedText;
  displayDate: LocalizedText;
  venueDate: LocalizedText;
  displayTime: LocalizedText;
  countdownKicker: LocalizedText;
  countdownTitle: LocalizedText;
  countdownSubtitle: LocalizedText;
  calendarTitle: LocalizedText;
  calendarAddBtn: LocalizedText;
  scheduleKicker: LocalizedText;
  scheduleTitle: LocalizedText;
  schedule: LiveScheduleItem[];
  venueKicker: LocalizedText;
  venueTitle: LocalizedText;
  venueName: LocalizedText;
  venueIcon: GlyphName;
  venueButton: LocalizedText;
  mapsUrl: string;
  momentsKicker: LocalizedText;
  momentsTitle: LocalizedText;
  momentsSubtitle: LocalizedText;
  moments: LiveMomentItem[];
  gratitudeTitle: LocalizedText;
  gratitudeText: LocalizedText;
  rsvpLabel: LocalizedText;
  rsvpNote: LocalizedText;
  whatsappCountryCode: string;
  whatsappLocalNumber: string;
  whatsappNumber: string;
  rsvpMessage: LocalizedText;
  sections: SectionVisibility;
  customSections: CustomSection[];
  elementStyles: Record<string, ElementStyleOverride>;
  fonts: {
    display: string;
    body: string;
    arabic: string;
  };
  portraitUrl: string;
  ogImageUrl: string;
  portraitPosition?: { x: number; y: number; zoom: number };
  heroVideoUrl: string;
  music: {
    enabled: boolean;
    title: string;
    artist: string;
    url: string;
  };
  theme: {
    primary: string;
    primaryDark: string;
    accent: string;
    muted: string;
    bg: string;
    surfaceAlt: string;
    cardBg: string;
    sealColor: string;
  };
}

export function getLoc(map: LocalizedText | undefined, lang: string, fallback = ''): string {
  if (!map) return fallback;
  if (map[lang] !== undefined && map[lang] !== '') return map[lang];
  if (map.en !== undefined && map.en !== '') return map.en;
  if (map.ar !== undefined && map.ar !== '') return map.ar;
  const first = Object.values(map).find((v) => v && v.trim() !== '');
  return first ?? fallback;
}

const WEDDING_BASE = OCCASION_PRESETS[0];

export const DEFAULT_LIVE_CONFIG: LiveConfig = {
  slug: WEDDING_BASE.slug,
  plan: 'vip',
  occasion: 'wedding',
  showCoupleAmpersand: WEDDING_BASE.showCoupleNames,
  languages: [
    { code: 'en', name: 'English', shortLabel: 'EN', dir: 'ltr' },
    { code: 'ar', name: 'العربية (Arabic)', shortLabel: 'ع', dir: 'rtl' },
  ],
  monogramLeft: WEDDING_BASE.monogramLeft,
  monogramRight: WEDDING_BASE.monogramRight,
  envelopeCta: { ...COMMON_INVITE_LOC.envelopeCta },
  envelopeHeroFormal: WEDDING_BASE.envelopeHeroFormal,
  envelopeHeroScript: WEDDING_BASE.envelopeHeroScript,
  groom: WEDDING_BASE.groom,
  bride: WEDDING_BASE.bride,
  coupleAmpersand: { en: '&', ar: '&', fr: '&', de: '&', es: '&', tr: '&', it: '&' },
  heroKicker: WEDDING_BASE.heroKicker,
  heroDate: WEDDING_BASE.heroDate,
  inviteTitle: WEDDING_BASE.inviteTitle,
  inviteSalutation: WEDDING_BASE.inviteSalutation,
  inviteMessage: WEDDING_BASE.inviteMessage,
  showBismillah: WEDDING_BASE.showBismillah,
  bismillahText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  showVerse: WEDDING_BASE.showVerse,
  verse: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
  verseRef: 'سورة الروم · ٢١',
  eventDateISO: WEDDING_BASE.eventDateISO,
  timezone: 'Africa/Cairo',
  calendar: WEDDING_BASE.calendar,
  monthYear: WEDDING_BASE.monthYear,
  displayDate: WEDDING_BASE.displayDate,
  venueDate: WEDDING_BASE.venueDate,
  displayTime: WEDDING_BASE.displayTime,
  countdownKicker: WEDDING_BASE.countdownKicker,
  countdownTitle: WEDDING_BASE.countdownTitle,
  countdownSubtitle: WEDDING_BASE.countdownSubtitle,
  calendarTitle: { ...COMMON_INVITE_LOC.calendarTitle },
  calendarAddBtn: { ...COMMON_INVITE_LOC.calendarAddBtn },
  scheduleKicker: { ...COMMON_INVITE_LOC.scheduleKicker },
  scheduleTitle: WEDDING_BASE.scheduleTitle,
  schedule: WEDDING_BASE.schedule,
  venueKicker: { ...COMMON_INVITE_LOC.venueKicker },
  venueTitle: WEDDING_BASE.venueTitle,
  venueName: WEDDING_BASE.venueName,
  venueIcon: 'pin',
  venueButton: { ...COMMON_INVITE_LOC.venueButton },
  mapsUrl: 'https://maps.google.com/?q=30.0444,31.2357',
  momentsKicker: { ...COMMON_INVITE_LOC.momentsKicker },
  momentsTitle: WEDDING_BASE.momentsTitle,
  momentsSubtitle: WEDDING_BASE.momentsSubtitle,
  moments: WEDDING_BASE.moments,
  gratitudeTitle: WEDDING_BASE.gratitudeTitle,
  gratitudeText: WEDDING_BASE.gratitudeText,
  rsvpLabel: { ...COMMON_INVITE_LOC.rsvpLabel },
  rsvpNote: { ...COMMON_INVITE_LOC.rsvpNote },
  whatsappCountryCode: '20',
  whatsappLocalNumber: '1001234567',
  whatsappNumber: '201001234567',
  rsvpMessage: WEDDING_BASE.rsvpMessage,
  sections: {
    intro: true,
    countdown: true,
    calendar: true,
    schedule: true,
    venue: true,
    guidelines: true,
    gratitude: true,
  },
  customSections: [],
  elementStyles: {},
  fonts: {
    display: '',
    body: '',
    arabic: '',
  },
  portraitUrl: '',
  ogImageUrl: '',
  portraitPosition: getDefaultPortraitPosition(WEDDING_BASE.id),
  heroVideoUrl: '',
  music: {
    enabled: true,
    title: 'Perfect',
    artist: 'Ed Sheeran',
    url: '',
  },
  theme: {
    primary: '#2D3A2E',
    primaryDark: '#1F281F',
    accent: '#4A5D30',
    muted: '#556453',
    bg: '#ffffff',
    surfaceAlt: '#f8faf7',
    cardBg: '#ffffff',
    sealColor: '',
  },
};

function mergeConfig(parsed: Partial<LiveConfig>): LiveConfig {
  return {
    ...DEFAULT_LIVE_CONFIG,
    ...parsed,
    languages: parsed.languages && parsed.languages.length > 0 ? parsed.languages : DEFAULT_LIVE_CONFIG.languages,
    sections: { ...DEFAULT_LIVE_CONFIG.sections, ...(parsed.sections || {}) },
    customSections: parsed.customSections ?? DEFAULT_LIVE_CONFIG.customSections,
    elementStyles: parsed.elementStyles ?? DEFAULT_LIVE_CONFIG.elementStyles,
    portraitPosition: parsed.portraitPosition
      ? { ...DEFAULT_LIVE_CONFIG.portraitPosition!, ...parsed.portraitPosition }
      : { ...DEFAULT_LIVE_CONFIG.portraitPosition! },
    fonts: { ...DEFAULT_LIVE_CONFIG.fonts, ...(parsed.fonts || {}) },
    theme: { ...DEFAULT_LIVE_CONFIG.theme, ...(parsed.theme || {}) },
    music: { ...DEFAULT_LIVE_CONFIG.music, ...(parsed.music || {}) },
    calendar: { ...DEFAULT_LIVE_CONFIG.calendar, ...(parsed.calendar || {}) },
    schedule: (parsed.schedule ?? DEFAULT_LIVE_CONFIG.schedule).map((s, i) => ({
      ...s,
      id: s.id || `sched-${i + 1}`,
    })),
    moments: (parsed.moments ?? DEFAULT_LIVE_CONFIG.moments).map((m, i) => ({
      ...m,
      id: m.id || `mom-${i + 1}`,
      icon: m.icon || 'sparkles',
    })),
  };
}

export function encodeLiveConfig(cfg: LiveConfig): string {
  const safe: LiveConfig = {
    ...cfg,
    portraitUrl: cfg.portraitUrl.startsWith('data:') ? '' : cfg.portraitUrl,
    ogImageUrl: cfg.ogImageUrl.startsWith('data:') ? '' : cfg.ogImageUrl,
    music: {
      ...cfg.music,
      url: cfg.music.url.startsWith('blob:') || cfg.music.url.startsWith('data:') ? '' : cfg.music.url,
    },
  };
  const bytes = new TextEncoder().encode(JSON.stringify(safe));
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeLiveConfigFromHash(): LiveConfig | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#invite=')) return null;
    const raw = hash.replace('#invite=', '').replace(/-/g, '+').replace(/_/g, '/');
    const padded = raw + '='.repeat((4 - (raw.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<LiveConfig>;
    return mergeConfig(parsed);
  } catch {
    return null;
  }
}

export interface ActiveEditTarget {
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
  isEnvelope?: boolean;
  swatchColor?: string;
  onChangeSwatchColor?: (hex: string) => void;
  iconValue?: GlyphName;
  onChangeIcon?: (icon: GlyphName) => void;
  editorKind?: 'date' | 'time';
  scheduleItemId?: string;
  rect: { top: number; left: number; width: number; height: number };
}

interface CtxVal {
  config: LiveConfig;
  setConfig: (next: LiveConfig | ((prev: LiveConfig) => LiveConfig)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  draftSavedAt: number | null;
  resetDraft: () => void;
  isGuestView: boolean;
  isPreviewMode: boolean;
  setIsPreviewMode: (preview: boolean) => void;
  activeEdit: ActiveEditTarget | null;
  setActiveEdit: (target: ActiveEditTarget | null) => void;
  photoModalOpen: boolean;
  setPhotoModalOpen: (open: boolean) => void;
}

const LiveConfigContext = createContext<CtxVal | null>(null);
const MAX_HISTORY = 50;
const DRAFT_STORAGE_KEY = 'nasj-draft-v1';

function loadSavedDraft(): LiveConfig | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LiveConfig>;
    return mergeConfig(parsed);
  } catch {
    return null;
  }
}

function persistDraftSafely(cfg: LiveConfig): boolean {
  try {
    const safe: LiveConfig = {
      ...cfg,
      music: {
        ...cfg.music,
        url: cfg.music.url.startsWith('blob:') ? '' : cfg.music.url,
      },
    };
    const json = JSON.stringify(safe);
    // Guard against huge embedded base64 photos exceeding localStorage quota
    if (json.length > 2_400_000) {
      const lite: LiveConfig = { ...safe, portraitUrl: '', ogImageUrl: '' };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(lite));
    } else {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, json);
    }
    return true;
  } catch {
    try {
      const lite: LiveConfig = {
        ...cfg,
        portraitUrl: '',
        ogImageUrl: '',
        music: { ...cfg.music, url: cfg.music.url.startsWith('blob:') ? '' : cfg.music.url },
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(lite));
      return true;
    } catch {
      return false;
    }
  }
}

export function LiveConfigProvider({ children }: { children: ReactNode }) {
  const [hashConfig] = useState<LiveConfig | null>(() => decodeLiveConfigFromHash());
  const [shortSlug] = useState<string | null>(() => extractShortSlugFromLocation());
  const isGuestView = Boolean(hashConfig || shortSlug);

  const [history, setHistory] = useState<{
    past: LiveConfig[];
    present: LiveConfig;
    future: LiveConfig[];
  }>(() => ({
    past: [],
    present: hashConfig || (!shortSlug ? loadSavedDraft() : null) || DEFAULT_LIVE_CONFIG,
    future: [],
  }));
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [activeEdit, setActiveEdit] = useState<ActiveEditTarget | null>(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  const config = history.present;

  // Load published invitation when opened via clean short link (`?i=<slug>` or `/i/<slug>`)
  useEffect(() => {
    if (!shortSlug) return;
    let alive = true;
    void fetchPublishedInvitation(shortSlug).then((loaded) => {
      if (alive && loaded) {
        setHistory((h) => ({ ...h, present: mergeConfig(loaded) }));
      }
    });
    return () => {
      alive = false;
    };
  }, [shortSlug]);

  const setConfigRaw = useCallback((updater: (prev: LiveConfig) => LiveConfig) => {
    setHistory((h) => {
      const nextPresent = updater(h.present);
      if (nextPresent === h.present) return h;
      return { ...h, present: nextPresent };
    });
  }, []);

  const setConfig = useCallback(
    (next: LiveConfig | ((prev: LiveConfig) => LiveConfig)) => {
      setHistory((h) => {
        const rawResolved = typeof next === 'function' ? next(h.present) : next;
        if (rawResolved === h.present) return h;
        const resolved = !isGuestView ? syncMonogramAndSlugFromNames(h.present, rawResolved) : rawResolved;
        if (!isGuestView && resolved.languages.length > 1) {
          scheduleAutoTranslations(h.present, resolved, setConfigRaw);
        }
        return {
          past: [...h.past.slice(-(MAX_HISTORY - 1)), h.present],
          present: resolved,
          future: [],
        };
      });
    },
    [isGuestView, setConfigRaw],
  );

  // Debounced Auto-Save Draft to localStorage in Studio mode
  useEffect(() => {
    if (isGuestView || history.past.length === 0) return;
    const timer = window.setTimeout(() => {
      if (persistDraftSafely(config)) {
        setDraftSavedAt(Date.now());
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [config, isGuestView, history.past.length]);

  const resetDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setConfig((prev) => ({
      ...DEFAULT_LIVE_CONFIG,
      ...buildOccasionPatch(prev.occasion),
      plan: prev.plan,
      languages: prev.languages,
      elementStyles: {},
    }));
    setActiveEdit(null);
  }, [setConfig]);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future.slice(0, MAX_HISTORY - 1)],
      };
    });
    setActiveEdit(null);
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        past: [...h.past.slice(-(MAX_HISTORY - 1)), h.present],
        present: next,
        future: h.future.slice(1),
      };
    });
    setActiveEdit(null);
  }, []);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  useEffect(() => {
    applyLiveThemeToDom({
      primary: config.theme.primary,
      bg: config.theme.bg,
      surfaceAlt: config.theme.surfaceAlt,
      cardBg: config.theme.cardBg,
      sealColor: config.theme.sealColor,
    });
  }, [config.theme]);

  // Basic Plan strictly enforces 1 single language and NO music
  useEffect(() => {
    if (config.plan === 'basic' && config.languages.length > 1) {
      setConfigRaw((prev) =>
        prev.plan === 'basic' && prev.languages.length > 1
          ? { ...prev, languages: [prev.languages[0]] }
          : prev,
      );
    }
  }, [config.plan, config.languages.length]);

  // Automatically fetch a fitting default audio track whenever switching to a non-wedding occasion (VIP only)
  useEffect(() => {
    if (config.plan === 'basic' || config.music.url || config.occasion === 'wedding') return;
    let alive = true;
    void fetchOccasionDefaultAudioUrl(config.occasion).then((url) => {
      if (alive && url) {
        setConfigRaw((prev) =>
          prev.plan === 'vip' && prev.occasion === config.occasion && !prev.music.url
            ? { ...prev, music: { ...prev.music, url } }
            : prev,
        );
      }
    });
    return () => {
      alive = false;
    };
  }, [config.plan, config.occasion, config.music.url]);

  useEffect(() => {
    const root = document.documentElement;
    if (config.fonts.display) {
      root.style.setProperty('--font-display-override', config.fonts.display);
      root.dataset.customDisplayFont = 'true';
    } else {
      root.style.removeProperty('--font-display-override');
      delete root.dataset.customDisplayFont;
    }

    if (config.fonts.body) {
      root.style.setProperty('--font-body-override', config.fonts.body);
      root.dataset.customBodyFont = 'true';
    } else {
      root.style.removeProperty('--font-body-override');
      delete root.dataset.customBodyFont;
    }

    if (config.fonts.arabic) {
      root.style.setProperty('--font-ar-override', config.fonts.arabic);
      root.dataset.customArFont = 'true';
    } else {
      root.style.removeProperty('--font-ar-override');
      delete root.dataset.customArFont;
    }
  }, [config.fonts]);

  useEffect(() => {
    const activeImg = isGuestView
      ? config.ogImageUrl || config.portraitUrl || getOccasionCoverImage(config.occasion)
      : 'https://nasj-seven.vercel.app/og-image.jpg?v=5';
    const setMeta = (selector: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', val);
    };
    setMeta('meta[property="og:image"]', activeImg);
    setMeta('meta[name="twitter:image"]', activeImg);
  }, [isGuestView, config.portraitUrl, config.ogImageUrl, config.occasion]);

  useEffect(() => {
    if (isGuestView) {
      setDocumentFavicon(buildInvitationFaviconDataUrl(config));
    } else {
      setDocumentFavicon('/favicon.png?v=6');
    }
  }, [
    isGuestView,
    config.theme.primary,
    config.theme.primaryDark,
    config.monogramLeft,
    config.monogramRight,
    config.showCoupleAmpersand,
  ]);

  return (
    <LiveConfigContext.Provider
      value={{
        config,
        setConfig,
        undo,
        redo,
        canUndo,
        canRedo,
        draftSavedAt,
        resetDraft,
        isGuestView,
        isPreviewMode,
        setIsPreviewMode,
        activeEdit,
        setActiveEdit,
        photoModalOpen,
        setPhotoModalOpen,
      }}
    >
      {children}
    </LiveConfigContext.Provider>
  );
}

export function useLiveConfig() {
  const ctx = useContext(LiveConfigContext);
  if (!ctx) throw new Error('useLiveConfig must be used inside <LiveConfigProvider>');
  return ctx;
}
