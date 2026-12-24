import type { LiveConfig, LocalizedText } from '../liveConfig';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toArDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

function toAsciiDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function capitalize(str: string): string {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function getLocalIsoOffset(dt: Date): string {
  const offsetMin = -dt.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

const AR_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] as const;
const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

const AR_MONTH_ALIASES: Array<[RegExp, number]> = [
  [/يناير|كانون الثاني/i, 0],
  [/فبراير|شباط/i, 1],
  [/مارس|[آاأ]ذار/i, 2],
  [/[أاإ]بريل|نيسان/i, 3],
  [/مايو|[أا]يار/i, 4],
  [/يونيو|يونية|حزيران/i, 5],
  [/يوليو|يولية|تموز/i, 6],
  [/[أا]غسطس|آب/i, 7],
  [/سبتمبر|[أا]يلول/i, 8],
  [/[أا]كتوبر|تشرين الأول/i, 9],
  [/نوفمبر|تشرين الثاني/i, 10],
  [/ديسمبر|كانون الأول/i, 11],
];

const LATIN_MONTH_ALIASES: Array<[RegExp, number]> = [
  [/\bjan(?:uary|vier|uar)?\b|\benero\b|\bocak\b|\bgennaio\b/i, 0],
  [/\bfeb(?:ruary|ruar|rero|braio)?\b|\bfévrier\b|\bşubat\b/i, 1],
  [/\bmar(?:ch|s|zo|t)?\b|\bmärz\b/i, 2],
  [/\bapr(?:il|ile)?\b|\bavril\b|\babril\b|\bnisan\b/i, 3],
  [/\bmay(?:o|ıs)?\b|\bmai\b|\bmaggio\b/i, 4],
  [/\bjun(?:e|i|io)?\b|\bjuin\b|\bhaziran\b|\bgiugno\b/i, 5],
  [/\bjul(?:y|i|io)?\b|\bjuillet\b|\btemmuz\b|\bluglio\b/i, 6],
  [/\baug(?:ust)?\b|\baoût\b|\bagosto\b|\bağustos\b/i, 7],
  [/\bsep(?:t(?:ember|embre|iembre)?)?\b|\beylül\b|\bsettembre\b/i, 8],
  [/\boct(?:ober|obre|ubre)?\b|\boktober\b|\bekim\b|\bottobre\b/i, 9],
  [/\bnov(?:ember|embre|iembre)?\b|\bkasım\b/i, 10],
  [/\bdec(?:ember|embre|iembre)?\b|\bdécembre\b|\bdezember\b|\bdiciembre\b|\baralık\b|\bdicembre\b/i, 11],
];

const LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
  tr: 'tr-TR',
  it: 'it-IT',
};

function formatFullDateForLang(dt: Date, lang: string): string {
  if (lang === 'ar') {
    const wd = AR_WEEKDAYS[dt.getDay()];
    const day = toArDigits(dt.getDate());
    const month = AR_MONTHS[dt.getMonth()];
    const year = toArDigits(dt.getFullYear());
    return `${wd}، ${day} ${month} ${year}`;
  }
  const locale = LOCALE_MAP[lang] || 'en-US';
  try {
    const formatted = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dt);
    return capitalize(formatted);
  } catch {
    return dt.toDateString();
  }
}

function formatMonthYearForLang(dt: Date, lang: string): string {
  if (lang === 'ar') {
    return `${AR_MONTHS[dt.getMonth()]} ${toArDigits(dt.getFullYear())}`;
  }
  const locale = LOCALE_MAP[lang] || 'en-US';
  try {
    const formatted = new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(dt);
    return capitalize(formatted);
  } catch {
    return `${dt.getMonth() + 1}/${dt.getFullYear()}`;
  }
}

function formatTimeForLang(hours24: number, minutes: number, lang: string, seconds = 0): string {
  const padMin = String(minutes).padStart(2, '0');
  const padSec = String(seconds).padStart(2, '0');
  const secPart = seconds > 0 ? `:${padSec}` : '';
  const isPm = hours24 >= 12;
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const h24 = String(hours24).padStart(2, '0');

  if (lang === 'ar') {
    const suffix = isPm ? 'مساءً' : 'صباحًا';
    const secAr = seconds > 0 ? `:${toArDigits(padSec)}` : '';
    return `الساعة ${toArDigits(h12)}:${toArDigits(padMin)}${secAr} ${suffix}`;
  }
  if (lang === 'en' || lang === 'es') {
    return `${h12}:${padMin}${secPart} ${isPm ? 'PM' : 'AM'}`;
  }
  if (lang === 'fr') {
    return seconds > 0 ? `${h24}h${padMin}:${padSec}` : `${h24}h${padMin}`;
  }
  if (lang === 'de') {
    return `${h24}:${padMin}${secPart} Uhr`;
  }
  return `${h24}:${padMin}${secPart}`;
}

function buildMeridiemAcrossAll(isPm: boolean): LocalizedText {
  return {
    ar: isPm ? 'مساءً' : 'صباحًا',
    en: isPm ? 'PM' : 'AM',
    fr: isPm ? 'PM' : 'AM',
    de: 'Uhr',
    es: isPm ? 'PM' : 'AM',
    tr: isPm ? 'ÖS' : 'ÖÖ',
    it: isPm ? 'PM' : 'AM',
  };
}

function buildLocalizedAcrossAll(formatter: (lang: string) => string): LocalizedText {
  const out: LocalizedText = {};
  for (const code of ['ar', 'en', 'fr', 'de', 'es', 'tr', 'it']) {
    out[code] = formatter(code);
  }
  return out;
}

function extractMonthIndex(normalized: string): number | null {
  for (const [rx, idx] of [...AR_MONTH_ALIASES, ...LATIN_MONTH_ALIASES]) {
    if (rx.test(normalized)) return idx;
  }
  return null;
}

function syncFirstScheduleTime(prev: LiveConfig, hours24: number, minutes: number): LiveConfig['schedule'] {
  if (!prev.schedule || prev.schedule.length === 0) return prev.schedule;
  const isPm = hours24 >= 12;
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const timeStr = `${h12}:${String(minutes).padStart(2, '0')}`;
  const meridiemLoc = buildMeridiemAcrossAll(isPm);
  return prev.schedule.map((item, idx) =>
    idx === 0 ? { ...item, time: timeStr, meridiem: meridiemLoc } : item,
  );
}

/**
 * Builds a complete, synchronized config patch from a `datetime-local` input (`YYYY-MM-DDTHH:mm`),
 * open to ANY valid 4-digit year (1900–9999), updating EVERY date & time surface across all 7 languages.
 */
export function buildSyncedDateTimePatch(
  dateTimeLocalValue: string,
  prev?: LiveConfig,
): Partial<LiveConfig> | null {
  const match = dateTimeLocalValue.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hours = Number(match[4]);
  const minutes = Number(match[5]);
  if (year < 1900 || year > 9999) return null;

  const dt = new Date(year, monthIndex, day, hours, minutes, 0, 0);
  if (!Number.isFinite(dt.getTime()) || dt.getFullYear() !== year || dt.getMonth() !== monthIndex || dt.getDate() !== day) {
    return null;
  }

  const fullDateLoc = buildLocalizedAcrossAll((code) => formatFullDateForLang(dt, code));
  const monthYearLoc = buildLocalizedAcrossAll((code) => formatMonthYearForLang(dt, code));
  const timeLoc = buildLocalizedAcrossAll((code) => formatTimeForLang(hours, minutes, code));
  const tz = getLocalIsoOffset(dt);

  return {
    eventDateISO: `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00${tz}`,
    calendar: { year, monthIndex, day },
    monthYear: monthYearLoc,
    heroDate: { ...fullDateLoc },
    displayDate: { ...fullDateLoc },
    venueDate: { ...fullDateLoc },
    displayTime: timeLoc,
    ...(prev ? { schedule: syncFirstScheduleTime(prev, hours, minutes) } : {}),
  };
}

/**
 * Open, flexible date parser supporting ANY 4-digit year (1900–9999) and any common format:
 * - ISO: "2030-09-18", "2050 / 12 / 31"
 * - DMY: "18/9/2030", "18 / 9 / 2030", "18-09-2030"
 * - Named month (7 languages): "السبت، ١٨ سبتمبر ٢٠٣٠", "18 Sep 2030", "سبتمبر ٢٠٣٠"
 * - Numeric MM/YYYY ("09/2030") or DD/MM ("18/09")
 * - Year-only ("2030" or "٢٠٣٠")
 */
export function parseLooseCalendarDate(
  rawText: string,
  fallback: { year: number; monthIndex: number; day: number },
): { year: number; monthIndex: number; day: number } | null {
  const normalized = toAsciiDigits(rawText).trim();
  if (!normalized) return null;

  // 1. YYYY-MM-DD
  const iso = normalized.match(/([1-9]\d{3})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    const m = Number(iso[2]) - 1;
    const d = Number(iso[3]);
    const check = new Date(y, m, d);
    if (y >= 1900 && check.getFullYear() === y && check.getMonth() === m && check.getDate() === d) {
      return { year: y, monthIndex: m, day: d };
    }
  }

  // 2. DD/MM/YYYY
  const dmy = normalized.match(/(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*([1-9]\d{3})/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]) - 1;
    const y = Number(dmy[3]);
    const check = new Date(y, m, d);
    if (y >= 1900 && check.getFullYear() === y && check.getMonth() === m && check.getDate() === d) {
      return { year: y, monthIndex: m, day: d };
    }
  }

  // 3. MM/YYYY (e.g. "09/2030")
  const my = normalized.match(/(?:^|[^\d])(\d{1,2})\s*[-/.]\s*([1-9]\d{3})(?:[^\d]|$)/);
  if (my) {
    const m = Number(my[1]) - 1;
    const y = Number(my[2]);
    if (y >= 1900 && m >= 0 && m <= 11) {
      const maxDay = new Date(y, m + 1, 0).getDate();
      return { year: y, monthIndex: m, day: Math.min(fallback.day, maxDay) };
    }
  }

  // 4. Named month in any supported language (+ optional day & 4-digit year)
  const monthIndex = extractMonthIndex(normalized);
  const yearMatch = normalized.match(/(?:^|[^\d])([1-9]\d{3})(?:[^\d]|$)/);
  if (monthIndex !== null) {
    const year = yearMatch && Number(yearMatch[1]) >= 1900 ? Number(yearMatch[1]) : fallback.year;
    const withoutYear = normalized.replace(/[1-9]\d{3}/g, ' ');
    const dayMatch = withoutYear.match(/(?:^|[^\d])([1-9]|[12]\d|3[01])(?:[^\d]|$)/);
    const maxDay = new Date(year, monthIndex + 1, 0).getDate();
    const day = dayMatch ? Number(dayMatch[1]) : Math.min(fallback.day, maxDay);
    const check = new Date(year, monthIndex, day);
    if (check.getFullYear() === year && check.getMonth() === monthIndex && check.getDate() === day) {
      return { year, monthIndex, day };
    }
  }

  // 5. DD/MM without year (e.g. "25/12")
  const dm = normalized.match(/(?:^|[^\d])(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:[^\d]|$)/);
  if (dm) {
    const d = Number(dm[1]);
    const m = Number(dm[2]) - 1;
    const y = fallback.year;
    const check = new Date(y, m, d);
    if (check.getFullYear() === y && check.getMonth() === m && check.getDate() === d) {
      return { year: y, monthIndex: m, day: d };
    }
  }

  // 6. Year-only edit (e.g. "2030", "2050")
  if (yearMatch && Number(yearMatch[1]) >= 1900) {
    const year = Number(yearMatch[1]);
    const maxDay = new Date(year, fallback.monthIndex + 1, 0).getDate();
    const day = Math.min(fallback.day, maxDay);
    return { year, monthIndex: fallback.monthIndex, day };
  }

  return null;
}

/**
 * Synchronizes an inline date edit (Hero cover, Calendar caption, Venue date, or Footer date) across
 * `heroDate`, `displayDate`, `venueDate`, `calendar`, `monthYear`, `eventDateISO`, and ALL 7 languages.
 */
export function applyInlineDateSync(prev: LiveConfig, lang: string, value: string): LiveConfig {
  const next: LiveConfig = {
    ...prev,
    heroDate: { ...prev.heroDate, [lang]: value },
    displayDate: { ...prev.displayDate, [lang]: value },
    venueDate: { ...prev.venueDate, [lang]: value },
  };

  const fallbackCal = prev.calendar || { year: new Date().getFullYear(), monthIndex: 0, day: 1 };
  const parsed = parseLooseCalendarDate(value, fallbackCal);
  if (!parsed) return next;

  const { year, monthIndex, day } = parsed;
  const timeMatch = prev.eventDateISO.match(/T(\d{2}:\d{2}(?::\d{2})?(?:[+-]\d{2}:\d{2}|Z)?)$/);
  const dt = new Date(year, monthIndex, day);
  const timeSuffix = timeMatch ? timeMatch[1] : `19:00:00${getLocalIsoOffset(dt)}`;
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');

  const otherLangFull = buildLocalizedAcrossAll((code) => formatFullDateForLang(dt, code));
  const monthYearLoc = buildLocalizedAcrossAll((code) => formatMonthYearForLang(dt, code));

  return {
    ...next,
    eventDateISO: `${year}-${mm}-${dd}T${timeSuffix}`,
    calendar: { year, monthIndex, day },
    monthYear: monthYearLoc,
    heroDate: { ...otherLangFull, [lang]: value },
    displayDate: { ...otherLangFull, [lang]: value },
    venueDate: { ...otherLangFull, [lang]: value },
  };
}

/**
 * Synchronizes an inline Calendar Month & Year edit (e.g. "أكتوبر ٢٠٣٠" / "October 2030" / "09/2040")
 * across the calendar grid, Countdown date, Hero/Calendar/Venue/Footer dates, and ALL 7 languages.
 */
export function applyInlineMonthYearSync(prev: LiveConfig, lang: string, value: string): LiveConfig {
  const normalized = toAsciiDigits(value).trim();
  const monthIndex = extractMonthIndex(normalized);
  const yearMatch = normalized.match(/(?:^|[^\d])([1-9]\d{3})(?:[^\d]|$)/);
  const numericMy = normalized.match(/(?:^|[^\d])(\d{1,2})\s*[-/.]\s*([1-9]\d{3})(?:[^\d]|$)/);

  const resolvedMonth =
    monthIndex !== null
      ? monthIndex
      : numericMy && Number(numericMy[1]) >= 1 && Number(numericMy[1]) <= 12
        ? Number(numericMy[1]) - 1
        : null;
  const resolvedYear =
    yearMatch && Number(yearMatch[1]) >= 1900
      ? Number(yearMatch[1])
      : numericMy && Number(numericMy[2]) >= 1900
        ? Number(numericMy[2])
        : null;

  if (resolvedMonth === null && resolvedYear === null) {
    return { ...prev, monthYear: { ...prev.monthYear, [lang]: value } };
  }

  const nextYear = resolvedYear ?? prev.calendar.year;
  const nextMonth = resolvedMonth ?? prev.calendar.monthIndex;
  const maxDay = new Date(nextYear, nextMonth + 1, 0).getDate();
  const nextDay = Math.min(prev.calendar.day, maxDay);
  const dt = new Date(nextYear, nextMonth, nextDay);

  const timeMatch = prev.eventDateISO.match(/T(\d{2}:\d{2}(?::\d{2})?(?:[+-]\d{2}:\d{2}|Z)?)$/);
  const timeSuffix = timeMatch ? timeMatch[1] : `19:00:00${getLocalIsoOffset(dt)}`;
  const mm = String(nextMonth + 1).padStart(2, '0');
  const dd = String(nextDay).padStart(2, '0');

  const fullDateLoc = buildLocalizedAcrossAll((code) => formatFullDateForLang(dt, code));
  const monthYearLoc = buildLocalizedAcrossAll((code) => formatMonthYearForLang(dt, code));

  return {
    ...prev,
    eventDateISO: `${nextYear}-${mm}-${dd}T${timeSuffix}`,
    calendar: { year: nextYear, monthIndex: nextMonth, day: nextDay },
    monthYear: { ...monthYearLoc, [lang]: value },
    heroDate: { ...fullDateLoc },
    displayDate: { ...fullDateLoc },
    venueDate: { ...fullDateLoc },
  };
}

/**
 * Synchronizes an inline Venue Time edit (e.g. "الساعة ٩:٠٠ مساءً", "9:00 PM", "21:30")
 * across the Countdown (`eventDateISO`), `displayTime` in ALL 7 languages, and first Schedule slot.
 */
export function applyInlineTimeSync(prev: LiveConfig, lang: string, value: string): LiveConfig {
  const normalized = toAsciiDigits(value).trim();
  const m = normalized.match(/(\d{1,2})(?::(\d{2})|h(\d{2}))?/i);
  if (!m) {
    return { ...prev, displayTime: { ...prev.displayTime, [lang]: value } };
  }

  let hours = Number(m[1]);
  const minutes = Number(m[2] ?? m[3] ?? '0');
  if (hours > 23 || minutes > 59) {
    return { ...prev, displayTime: { ...prev.displayTime, [lang]: value } };
  }

  const isPm = /مساء|مساءً|مساءا|pm|\bم\b/i.test(normalized);
  const isAm = /صباح|صباحًا|صباحا|am|\bص\b/i.test(normalized);
  if (isPm && hours < 12) hours += 12;
  else if (isAm && hours === 12) hours = 0;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const datePrefix = prev.eventDateISO.split('T')[0] || '2027-09-18';
  const tzMatch = prev.eventDateISO.match(/([+-]\d{2}:\d{2}|Z)$/);
  const tz = tzMatch ? tzMatch[1] : getLocalIsoOffset(new Date());
  const timeLoc = buildLocalizedAcrossAll((code) => formatTimeForLang(hours, minutes, code));

  return {
    ...prev,
    eventDateISO: `${datePrefix}T${hh}:${mm}:00${tz}`,
    displayTime: { ...timeLoc, [lang]: value },
    schedule: syncFirstScheduleTime(prev, hours, minutes),
  };
}

/**
 * Synchronizes edits to the FIRST schedule item's time/meridiem back to Venue Time & Countdown!
 */
export function applyFirstScheduleTimeSync(
  prev: LiveConfig,
  timeText: string,
  meridiemText: string,
): LiveConfig {
  const combined = `${toAsciiDigits(timeText).trim()} ${meridiemText.trim()}`.trim();
  const m = combined.match(/(\d{1,2})(?::(\d{2}))?/);
  if (!m) return prev;
  let hours = Number(m[1]);
  const minutes = Number(m[2] ?? '0');
  if (hours > 23 || minutes > 59) return prev;

  const isPm = /مساء|مساءً|مساءا|pm|ös|\bم\b/i.test(combined);
  const isAm = /صباح|صباحًا|صباحا|am|öö|\bص\b/i.test(combined);
  if (isPm && hours < 12) hours += 12;
  else if (isAm && hours === 12) hours = 0;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const datePrefix = prev.eventDateISO.split('T')[0] || '2027-09-18';
  const tzMatch = prev.eventDateISO.match(/([+-]\d{2}:\d{2}|Z)$/);
  const tz = tzMatch ? tzMatch[1] : getLocalIsoOffset(new Date());
  const timeLoc = buildLocalizedAcrossAll((code) => formatTimeForLang(hours, minutes, code));

  return {
    ...prev,
    eventDateISO: `${datePrefix}T${hh}:${mm}:00${tz}`,
    displayTime: timeLoc,
  };
}

export interface ClockTimeValue {
  hours24: number;
  minutes: number;
  seconds: number;
}

/** Extracts `{ hours24, minutes, seconds }` from an ISO date-time string. */
export function extractClockFromIso(iso: string): ClockTimeValue {
  const m = iso.match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return { hours24: 19, minutes: 30, seconds: 0 };
  return {
    hours24: Math.min(23, Math.max(0, Number(m[1]))),
    minutes: Math.min(59, Math.max(0, Number(m[2]))),
    seconds: Math.min(59, Math.max(0, Number(m[3] ?? '0'))),
  };
}

/** Extracts `{ hours24, minutes, seconds }` from a schedule item's time & meridiem strings. */
export function extractClockFromScheduleItem(timeStr: string, meridiemStr: string): ClockTimeValue {
  const normalized = toAsciiDigits(`${timeStr} ${meridiemStr}`).trim();
  const m = normalized.match(/(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?/);
  if (!m) return { hours24: 19, minutes: 30, seconds: 0 };
  let hours = Number(m[1]);
  const minutes = Math.min(59, Math.max(0, Number(m[2] ?? '0')));
  const seconds = Math.min(59, Math.max(0, Number(m[3] ?? '0')));
  const isPm = /مساء|مساءً|مساءا|pm|ös|\bم\b/i.test(normalized);
  const isAm = /صباح|صباحًا|صباحا|am|öö|\bص\b/i.test(normalized);
  if (isPm && hours < 12) hours += 12;
  else if (isAm && hours === 12) hours = 0;
  return { hours24: Math.min(23, Math.max(0, hours)), minutes, seconds };
}

/**
 * Applies a calendar picker selection (`{ year, monthIndex, day }`) across EVERY date surface
 * in the invitation & all 7 languages while preserving the exact existing clock time (including seconds!).
 */
export function applyCalendarPickerSync(
  prev: LiveConfig,
  date: { year: number; monthIndex: number; day: number },
): LiveConfig {
  const year = Math.min(9999, Math.max(1900, date.year));
  const monthIndex = Math.min(11, Math.max(0, date.monthIndex));
  const maxDay = new Date(year, monthIndex + 1, 0).getDate();
  const day = Math.min(maxDay, Math.max(1, date.day));
  const dt = new Date(year, monthIndex, day);

  const clock = extractClockFromIso(prev.eventDateISO);
  const hh = String(clock.hours24).padStart(2, '0');
  const min = String(clock.minutes).padStart(2, '0');
  const sec = String(clock.seconds).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const tz = getLocalIsoOffset(new Date(year, monthIndex, day, clock.hours24, clock.minutes, clock.seconds));

  const fullDateLoc = buildLocalizedAcrossAll((code) => formatFullDateForLang(dt, code));
  const monthYearLoc = buildLocalizedAcrossAll((code) => formatMonthYearForLang(dt, code));

  return {
    ...prev,
    eventDateISO: `${year}-${mm}-${dd}T${hh}:${min}:${sec}${tz}`,
    calendar: { year, monthIndex, day },
    monthYear: monthYearLoc,
    heroDate: { ...fullDateLoc },
    displayDate: { ...fullDateLoc },
    venueDate: { ...fullDateLoc },
  };
}

/**
 * Applies a clock time picker selection (`{ hours24, minutes, seconds }`) across Countdown (`eventDateISO`),
 * Venue Time (`displayTime` in all 7 languages), and the first Schedule slot.
 */
export function applyClockPickerSync(prev: LiveConfig, clock: ClockTimeValue): LiveConfig {
  const hours24 = Math.min(23, Math.max(0, clock.hours24));
  const minutes = Math.min(59, Math.max(0, clock.minutes));
  const seconds = Math.min(59, Math.max(0, clock.seconds));

  const { year, monthIndex, day } = prev.calendar;
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const hh = String(hours24).padStart(2, '0');
  const min = String(minutes).padStart(2, '0');
  const sec = String(seconds).padStart(2, '0');
  const tz = getLocalIsoOffset(new Date(year, monthIndex, day, hours24, minutes, seconds));

  const timeLoc = buildLocalizedAcrossAll((code) => formatTimeForLang(hours24, minutes, code, seconds));
  const isPm = hours24 >= 12;
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const schedTimeStr = seconds > 0 ? `${h12}:${min}:${sec}` : `${h12}:${min}`;
  const meridiemLoc = buildMeridiemAcrossAll(isPm);

  return {
    ...prev,
    eventDateISO: `${year}-${mm}-${dd}T${hh}:${min}:${sec}${tz}`,
    displayTime: timeLoc,
    schedule: prev.schedule.map((item, idx) =>
      idx === 0 ? { ...item, time: schedTimeStr, meridiem: meridiemLoc } : item,
    ),
  };
}

/** Applies a clock picker selection to a specific schedule item (and syncs Venue/Countdown if it is item #0). */
export function applyScheduleItemClockSync(
  prev: LiveConfig,
  itemId: string,
  clock: ClockTimeValue,
): LiveConfig {
  const idx = prev.schedule.findIndex((s) => s.id === itemId);
  if (idx === -1) return prev;
  if (idx === 0) return applyClockPickerSync(prev, clock);

  const hours24 = Math.min(23, Math.max(0, clock.hours24));
  const minutes = Math.min(59, Math.max(0, clock.minutes));
  const seconds = Math.min(59, Math.max(0, clock.seconds));
  const isPm = hours24 >= 12;
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const min = String(minutes).padStart(2, '0');
  const sec = String(seconds).padStart(2, '0');
  const schedTimeStr = seconds > 0 ? `${h12}:${min}:${sec}` : `${h12}:${min}`;
  const meridiemLoc = buildMeridiemAcrossAll(isPm);

  return {
    ...prev,
    schedule: prev.schedule.map((item) =>
      item.id === itemId ? { ...item, time: schedTimeStr, meridiem: meridiemLoc } : item,
    ),
  };
}
