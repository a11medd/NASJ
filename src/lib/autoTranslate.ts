import type { LiveConfig, LocalizedText } from '../liveConfig';

const TOP_LEVEL_LOC_KEYS = [
  'heroKicker',
  'groom',
  'bride',
  'coupleAmpersand',
  'envelopeHeroFormal',
  'envelopeHeroScript',
  'envelopeCta',
  'inviteTitle',
  'inviteSalutation',
  'inviteMessage',
  'countdownKicker',
  'countdownTitle',
  'countdownSubtitle',
  'calendarTitle',
  'calendarAddBtn',
  'monthYear',
  'heroDate',
  'displayDate',
  'venueDate',
  'displayTime',
  'scheduleKicker',
  'scheduleTitle',
  'venueKicker',
  'venueTitle',
  'venueName',
  'venueButton',
  'momentsKicker',
  'momentsTitle',
  'momentsSubtitle',
  'gratitudeTitle',
  'gratitudeText',
  'rsvpLabel',
  'rsvpNote',
  'rsvpMessage',
] as const;

export interface SingleLangEdit {
  key: string;
  srcLang: string;
  value: string;
  targetLangs: string[];
  /** Reads the current LocalizedText at this field path inside the latest LiveConfig. */
  readLoc: (cfg: LiveConfig) => LocalizedText | undefined;
  /** Returns a new LiveConfig with `targetLang` updated to `translated`. */
  applyLoc: (cfg: LiveConfig, targetLang: string, translated: string) => LiveConfig;
}

function findSingleChangedLang(
  prevLoc: LocalizedText | undefined,
  nextLoc: LocalizedText | undefined,
  activeCodes: string[],
): { srcLang: string; value: string } | null {
  if (!prevLoc || !nextLoc || prevLoc === nextLoc) return null;
  const changed: string[] = [];
  for (const code of activeCodes) {
    if ((prevLoc[code] ?? '') !== (nextLoc[code] ?? '')) {
      changed.push(code);
    }
  }
  // Only trigger auto-translation when STRICTLY ONE active language was edited
  // (avoids firing on template switches, dateSync patches, or multi-lang bulk updates).
  if (changed.length !== 1) return null;
  const srcLang = changed[0];
  const value = (nextLoc[srcLang] ?? '').trim();
  if (!value) return null;
  return { srcLang, value };
}

/**
 * Inspects every top-level & nested LocalizedText field between `prev` and `next`,
 * returning edits where strictly one language changed while other active languages exist.
 */
export function diffSingleLangLocalizedEdits(prev: LiveConfig, next: LiveConfig): SingleLangEdit[] {
  const activeCodes = next.languages.map((l) => l.code);
  if (activeCodes.length < 2) return [];

  const edits: SingleLangEdit[] = [];

  // 1. Top-level localized fields
  for (const field of TOP_LEVEL_LOC_KEYS) {
    const diff = findSingleChangedLang(prev[field], next[field], activeCodes);
    if (!diff) continue;
    edits.push({
      key: `top.${field}`,
      srcLang: diff.srcLang,
      value: diff.value,
      targetLangs: activeCodes.filter((c) => c !== diff.srcLang),
      readLoc: (cfg) => cfg[field],
      applyLoc: (cfg, tLang, translated) => ({
        ...cfg,
        [field]: { ...cfg[field], [tLang]: translated },
      }),
    });
  }

  // 2. Schedule items (meridiem, title, note)
  for (const item of next.schedule) {
    const prevItem = prev.schedule.find((s) => s.id === item.id);
    if (!prevItem) continue;
    for (const sub of ['meridiem', 'title', 'note'] as const) {
      const diff = findSingleChangedLang(prevItem[sub], item[sub], activeCodes);
      if (!diff) continue;
      edits.push({
        key: `sched.${item.id}.${sub}`,
        srcLang: diff.srcLang,
        value: diff.value,
        targetLangs: activeCodes.filter((c) => c !== diff.srcLang),
        readLoc: (cfg) => cfg.schedule.find((s) => s.id === item.id)?.[sub],
        applyLoc: (cfg, tLang, translated) => ({
          ...cfg,
          schedule: cfg.schedule.map((s) =>
            s.id === item.id ? { ...s, [sub]: { ...s[sub], [tLang]: translated } } : s,
          ),
        }),
      });
    }
  }

  // 3. Moments cards (title, text, dressCode group text & swatch labels)
  for (const mom of next.moments) {
    const prevMom = prev.moments.find((m) => m.id === mom.id);
    if (!prevMom) continue;
    for (const sub of ['title', 'text'] as const) {
      const diff = findSingleChangedLang(prevMom[sub], mom[sub], activeCodes);
      if (!diff) continue;
      edits.push({
        key: `moment.${mom.id}.${sub}`,
        srcLang: diff.srcLang,
        value: diff.value,
        targetLangs: activeCodes.filter((c) => c !== diff.srcLang),
        readLoc: (cfg) => cfg.moments.find((m) => m.id === mom.id)?.[sub],
        applyLoc: (cfg, tLang, translated) => ({
          ...cfg,
          moments: cfg.moments.map((m) =>
            m.id === mom.id ? { ...m, [sub]: { ...m[sub], [tLang]: translated } } : m,
          ),
        }),
      });
    }

    if (mom.dressCode && prevMom.dressCode) {
      mom.dressCode.forEach((dg, gi) => {
        const prevDg = prevMom.dressCode?.[gi];
        if (!prevDg) return;
        const gDiff = findSingleChangedLang(prevDg.text, dg.text, activeCodes);
        if (gDiff) {
          edits.push({
            key: `moment.${mom.id}.dc.${gi}.text`,
            srcLang: gDiff.srcLang,
            value: gDiff.value,
            targetLangs: activeCodes.filter((c) => c !== gDiff.srcLang),
            readLoc: (cfg) => cfg.moments.find((m) => m.id === mom.id)?.dressCode?.[gi]?.text,
            applyLoc: (cfg, tLang, translated) => ({
              ...cfg,
              moments: cfg.moments.map((m) =>
                m.id === mom.id && m.dressCode
                  ? {
                      ...m,
                      dressCode: m.dressCode.map((g, idx) =>
                        idx === gi ? { ...g, text: { ...g.text, [tLang]: translated } } : g,
                      ),
                    }
                  : m,
              ),
            }),
          });
        }
        dg.swatches.forEach((sw, si) => {
          const prevSw = prevDg.swatches?.[si];
          if (!prevSw) return;
          const swDiff = findSingleChangedLang(prevSw.label, sw.label, activeCodes);
          if (!swDiff) return;
          edits.push({
            key: `moment.${mom.id}.dc.${gi}.sw.${si}`,
            srcLang: swDiff.srcLang,
            value: swDiff.value,
            targetLangs: activeCodes.filter((c) => c !== swDiff.srcLang),
            readLoc: (cfg) => cfg.moments.find((m) => m.id === mom.id)?.dressCode?.[gi]?.swatches?.[si]?.label,
            applyLoc: (cfg, tLang, translated) => ({
              ...cfg,
              moments: cfg.moments.map((m) =>
                m.id === mom.id && m.dressCode
                  ? {
                      ...m,
                      dressCode: m.dressCode.map((g, idx) =>
                        idx === gi
                          ? {
                              ...g,
                              swatches: g.swatches.map((s, sIdx) =>
                                sIdx === si ? { ...s, label: { ...s.label, [tLang]: translated } } : s,
                              ),
                            }
                          : g,
                      ),
                    }
                  : m,
              ),
            }),
          });
        });
      });
    }
  }

  // 4. Custom user-added sections & cards
  for (const sec of next.customSections) {
    const prevSec = prev.customSections.find((s) => s.id === sec.id);
    if (!prevSec) continue;
    for (const sub of ['kicker', 'title', 'subtitle'] as const) {
      const diff = findSingleChangedLang(prevSec[sub], sec[sub], activeCodes);
      if (!diff) continue;
      edits.push({
        key: `custom.${sec.id}.${sub}`,
        srcLang: diff.srcLang,
        value: diff.value,
        targetLangs: activeCodes.filter((c) => c !== diff.srcLang),
        readLoc: (cfg) => cfg.customSections.find((s) => s.id === sec.id)?.[sub],
        applyLoc: (cfg, tLang, translated) => ({
          ...cfg,
          customSections: cfg.customSections.map((s) =>
            s.id === sec.id ? { ...s, [sub]: { ...s[sub], [tLang]: translated } } : s,
          ),
        }),
      });
    }
    for (const card of sec.cards) {
      const prevCard = prevSec.cards.find((c) => c.id === card.id);
      if (!prevCard) continue;
      for (const sub of ['title', 'text'] as const) {
        const diff = findSingleChangedLang(prevCard[sub], card[sub], activeCodes);
        if (!diff) continue;
        edits.push({
          key: `custom.${sec.id}.${card.id}.${sub}`,
          srcLang: diff.srcLang,
          value: diff.value,
          targetLangs: activeCodes.filter((c) => c !== diff.srcLang),
          readLoc: (cfg) =>
            cfg.customSections.find((s) => s.id === sec.id)?.cards.find((c) => c.id === card.id)?.[sub],
          applyLoc: (cfg, tLang, translated) => ({
            ...cfg,
            customSections: cfg.customSections.map((s) =>
              s.id === sec.id
                ? {
                    ...s,
                    cards: s.cards.map((c) =>
                      c.id === card.id ? { ...c, [sub]: { ...c[sub], [tLang]: translated } } : c,
                    ),
                  }
                : s,
            ),
          }),
        });
      }
    }
  }

  return edits;
}

const translationCache = new Map<string, string>();

/**
 * Translates text between any two supported invitation languages with in-memory caching,
 * Google Translate GTX primary endpoint (CORS `*`), and MyMemory fallback.
 */
export async function translateText(text: string, srcLang: string, targetLang: string): Promise<string | null> {
  const clean = text.trim();
  if (!clean || srcLang === targetLang) return clean || null;
  // Pure punctuation / symbols like "&" stay identical across languages
  if (/^[\s&+·•\-—–|♥♡★✦✨]+$/u.test(clean)) return clean;

  const cacheKey = `${srcLang}|${targetLang}|${clean}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  // 1. Primary: Google Translate GTX (fast, accurate on Egyptian Arabic names & wedding phrasing)
  try {
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(srcLang)}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(clean)}`,
    );
    if (res.ok) {
      const data = (await res.json()) as unknown[];
      if (Array.isArray(data?.[0])) {
        const joined = (data[0] as Array<[string]>)
          .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim();
        if (joined) {
          translationCache.set(cacheKey, joined);
          return joined;
        }
      }
    }
  } catch {
    /* fall through to secondary provider */
  }

  // 2. Fallback: MyMemory public translation API
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${encodeURIComponent(srcLang)}|${encodeURIComponent(targetLang)}`,
    );
    if (res.ok) {
      const data = (await res.json()) as { responseData?: { translatedText?: string } };
      const out = data?.responseData?.translatedText?.trim();
      if (out) {
        translationCache.set(cacheKey, out);
        return out;
      }
    }
  } catch {
    /* offline fallback: leave target language untouched */
  }

  return null;
}

interface PendingJob {
  timer: number;
  run: () => void;
}

const pendingJobs = new Map<string, PendingJob>();
const versionMap = new Map<string, number>();

export function extractNameInitial(loc: LocalizedText | undefined): string {
  if (!loc) return '';
  const preferred = (loc.en || loc.fr || loc.de || loc.es || loc.tr || loc.it || loc.ar || '').trim();
  const m = preferred.match(/[A-Za-z\u0621-\u064A]/u);
  return m ? m[0].toUpperCase() : '';
}

function buildSlugFromNames(groomEn: string, brideEn: string, showAmp: boolean): string {
  const cleanPart = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const g = cleanPart(groomEn);
  const b = showAmp ? cleanPart(brideEn) : '';
  return [g, b].filter(Boolean).join('-') || 'nasj-invite';
}

/**
 * Keeps Wax Seal / Card Monogram initials (`monogramLeft`, `monogramRight`) and `slug`
 * automatically synced whenever the couple / host names change (respecting manual monogram overrides).
 */
export function syncMonogramAndSlugFromNames(prev: LiveConfig, next: LiveConfig): LiveConfig {
  const groomChanged = prev.groom !== next.groom;
  const brideChanged = prev.bride !== next.bride;
  if (!groomChanged && !brideChanged) return next;

  let out = next;
  if (groomChanged) {
    const prevInit = extractNameInitial(prev.groom);
    const nextInit = extractNameInitial(next.groom);
    if (nextInit && (!prev.monogramLeft || prev.monogramLeft.toUpperCase() === prevInit)) {
      out = { ...out, monogramLeft: nextInit };
    }
  }
  if (brideChanged) {
    const prevInit = extractNameInitial(prev.bride);
    const nextInit = extractNameInitial(next.bride);
    if (nextInit && (!prev.monogramRight || prev.monogramRight.toUpperCase() === prevInit)) {
      out = { ...out, monogramRight: nextInit };
    }
  }

  const nextGroomEn = (out.groom.en || '').trim();
  const nextBrideEn = (out.bride.en || '').trim();
  if (nextGroomEn) {
    const autoSlug = buildSlugFromNames(nextGroomEn, nextBrideEn, out.showCoupleAmpersand);
    if (autoSlug !== out.slug) {
      out = { ...out, slug: autoSlug };
    }
  }
  return out;
}

/**
 * Schedules debounced cross-language auto-translation for any single-language edits.
 * Stale responses are safely discarded and never overwrite newer edits.
 */
export function scheduleAutoTranslations(
  prev: LiveConfig,
  next: LiveConfig,
  commitSilent: (updater: (latest: LiveConfig) => LiveConfig) => void,
) {
  if (typeof window === 'undefined') return;
  const edits = diffSingleLangLocalizedEdits(prev, next);
  if (edits.length === 0) return;

  for (const edit of edits) {
    const prevJob = pendingJobs.get(edit.key);
    if (prevJob) window.clearTimeout(prevJob.timer);

    const nextVer = (versionMap.get(edit.key) ?? 0) + 1;
    versionMap.set(edit.key, nextVer);

    const run = () => {
      pendingJobs.delete(edit.key);
      for (const targetLang of edit.targetLangs) {
        const originalTargetBefore = edit.readLoc(next)?.[targetLang] ?? '';
        void translateText(edit.value, edit.srcLang, targetLang).then((translated) => {
          if (!translated) return;
          if (versionMap.get(edit.key) !== nextVer) return;
          commitSilent((latest) => {
            const currentLoc = edit.readLoc(latest);
            if (!currentLoc) return latest;
            // Ensure source hasn't changed and target wasn't manually edited while request was in flight
            if ((currentLoc[edit.srcLang] ?? '').trim() !== edit.value) return latest;
            if ((currentLoc[targetLang] ?? '') !== originalTargetBefore) return latest;
            const applied = edit.applyLoc(latest, targetLang, translated);
            return syncMonogramAndSlugFromNames(latest, applied);
          });
        });
      }
    };

    const timer = window.setTimeout(run, 320);
    pendingJobs.set(edit.key, { timer, run });
  }
}

/** Immediately executes all queued translations (called on language switch so the new language updates right away). */
export function flushAutoTranslations() {
  if (typeof window === 'undefined') return;
  const jobs = Array.from(pendingJobs.values());
  pendingJobs.clear();
  for (const job of jobs) {
    window.clearTimeout(job.timer);
    job.run();
  }
}
