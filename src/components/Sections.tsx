import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getLoc, useLiveConfig } from '../liveConfig';
import {
  applyFirstScheduleTimeSync,
  applyInlineDateSync,
  applyInlineMonthYearSync,
  applyInlineTimeSync,
} from '../lib/dateSync';
import { downloadIcsEvent } from '../lib/ics';
import { useCountdown } from '../hooks/useCountdown';
import type { MusicStatus } from '../hooks/useMusic';
import { useLang } from '../i18n';
import { useStudioLang } from '../studioI18n';
import { Editable } from './Editable';
import { ClockIcon, DiamondMark, FleuronRow, GuidelineGlyph, NoteIcon, PinIcon, SUGGESTED_ICONS, type GlyphName } from './Ornaments';
import { Reveal } from './Reveal';
import { RsvpSeal } from './WaxSeal';
import { TornDivider } from './TornDivider';

/* ───────────────────────── Backdrop ───────────────────────── */

export function Backdrop() {
  return <div className="backdrop" aria-hidden="true" />;
}

/* ───────────────────────── Shared editable heading ───────────────────────── */

function SectionHeading({
  idPrefix,
  kicker,
  onChangeKicker,
  title,
  onChangeTitle,
  subtitle,
  onChangeSubtitle,
  ornament,
}: {
  idPrefix: string;
  kicker?: string;
  onChangeKicker?: (v: string) => void;
  title: string;
  onChangeTitle?: (v: string) => void;
  subtitle?: string;
  onChangeSubtitle?: (v: string) => void;
  ornament?: ReactNode;
}) {
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  return (
    <Reveal>
      {kicker !== undefined && (
        <Editable
          id={`${idPrefix}.kicker`}
          label={isAr ? 'العنوان الفرعي العلوي' : 'Section Kicker'}
          as="p"
          className="section-kicker"
          value={kicker}
          onChangeText={onChangeKicker}
        >
          {kicker}
        </Editable>
      )}
      <Editable
        id={`${idPrefix}.title`}
        label={isAr ? 'عنوان القسم' : 'Section Title'}
        as="h2"
        className="section-title"
        value={title}
        onChangeText={onChangeTitle}
      >
        <span className="foil-light">
          {title.split('&').map((part, i) => (
            <span key={i}>
              {i > 0 && <span className="amp-g">&amp;</span>}
              {part}
            </span>
          ))}
        </span>
      </Editable>
      {subtitle !== undefined && (
        <Editable
          id={`${idPrefix}.subtitle`}
          label={isAr ? 'وصف القسم' : 'Section Subtitle'}
          as="p"
          className="section-subtitle"
          value={subtitle}
          onChangeText={onChangeSubtitle}
        >
          {subtitle}
        </Editable>
      )}
      {ornament}
    </Reveal>
  );
}

/* ───────────────────────── The Big Day · Countdown ───────────────────────── */

export function Countdown() {
  const { t, num, lang } = useLang();
  const c = t.countdown;
  const { config, setConfig } = useLiveConfig();
  const { days, hours, minutes, seconds, done } = useCountdown(config.eventDateISO);
  if (!config.sections.countdown) return null;
  const values = [days, hours, minutes, seconds];

  const kicker = getLoc(config.countdownKicker, lang);
  const title = getLoc(config.countdownTitle, lang);
  const subtitle = getLoc(config.countdownSubtitle, lang);

  return (
    <section className="section lang-fade" aria-label={c.aria}>
      <TornDivider variant={1} />
      <SectionHeading
        idPrefix="countdown"
        kicker={kicker}
        onChangeKicker={(v) => setConfig((p) => ({ ...p, countdownKicker: { ...p.countdownKicker, [lang]: v } }))}
        title={title}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, countdownTitle: { ...p.countdownTitle, [lang]: v } }))}
        subtitle={subtitle}
        onChangeSubtitle={(v) => setConfig((p) => ({ ...p, countdownSubtitle: { ...p.countdownSubtitle, [lang]: v } }))}
      />

      <Reveal delay={120}>
        <div className="countdown-stage">
          {done ? (
            <p className="countdown-done">{c.done}</p>
          ) : (
            <div className="countdown-editorial" role="timer" aria-live="off">
              {values.map((value, i) => (
                <div key={i} className="countdown-group">
                  {i > 0 && (
                    <span className="countdown-dot" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <div className="countdown-col">
                    <span className="countdown-num">{num(String(value).padStart(2, '0'))}</span>
                    <span className="countdown-label">{c.units[i]}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Save The Date · Calendar ───────────────────────── */

function isAppleDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function getCalendarLink(summary: string, locationName: string, eventDateISO: string, timezone: string, mapsUrl: string) {
  const start = new Date(eventDateISO);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: summary,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: `${summary} — ${locationName}\nMap: ${mapsUrl}`,
    location: `${locationName} (${mapsUrl})`,
    ctz: timezone,
  });
  return {
    href: `https://calendar.google.com/calendar/render?${params.toString()}`,
    external: true,
  };
}

export function SaveTheDate() {
  const { t, num, lang } = useLang();
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const c = t.calendar;
  const { config, setConfig } = useLiveConfig();
  const { year, monthIndex, day } = config.calendar;

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  }, [year, monthIndex]);

  const calendarLink = useMemo(() => {
    const groom = getLoc(config.groom, lang);
    const bride = getLoc(config.bride, lang);
    const title = getLoc(config.inviteTitle, lang);
    const names = config.showCoupleAmpersand && bride ? `${groom} ${t.hero.amp} ${bride}` : groom;
    return getCalendarLink(`${names} — ${title}`, getLoc(config.venueName, lang), config.eventDateISO, config.timezone, config.mapsUrl);
  }, [lang, t.hero.amp, config.groom, config.bride, config.showCoupleAmpersand, config.inviteTitle, config.venueName, config.eventDateISO, config.timezone, config.mapsUrl]);

  if (!config.sections.calendar) return null;

  const calTitle = getLoc(config.calendarTitle, lang);
  const monthYear = getLoc(config.monthYear, lang);
  const displayDate = getLoc(config.displayDate, lang);
  const addBtn = getLoc(config.calendarAddBtn, lang);

  return (
    <section className="section lang-fade" aria-label={c.aria}>
      <TornDivider variant={2} />
      <SectionHeading
        idPrefix="calendar"
        title={calTitle}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, calendarTitle: { ...p.calendarTitle, [lang]: v } }))}
        ornament={
          <Editable id="ornament.calendar" label={isAr ? 'الزخرفة' : 'Ornament'} as="div" className="inline-block w-full">
            <FleuronRow center="star" className="fleuron-row fleuron-row--tight" />
          </Editable>
        }
      />

      <Reveal delay={120}>
        <div className="glass-panel calendar">
          <div className="calendar-head">
            <Editable
              id="calendar.monthYear"
              label={isAr ? 'الشهر والسنة' : 'Calendar Month & Year'}
              editorKind="date"
              as="span"
              className="calendar-month"
              value={monthYear}
              onChangeText={(v) => setConfig((p) => applyInlineMonthYearSync(p, lang, v))}
            >
              {monthYear}
            </Editable>
          </div>
          <div className="calendar-grid" role="grid" aria-label={monthYear}>
            {c.weekdays.map((d) => (
              <span key={d} className="calendar-wd" role="columnheader">
                {d}
              </span>
            ))}
            {cells.map((n, i) =>
              n === null ? (
                <span key={`b${i}`} className="calendar-day is-blank" aria-hidden="true" />
              ) : (
                <span key={n} role="gridcell" className={`calendar-day${n === day ? ' is-wedding' : ''}`} aria-label={n === day ? c.weddingDay : undefined}>
                  {n === day && (
                    <svg className="calendar-heart" viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M20 34S5 25.2 5 15.2A7.6 7.6 0 0 1 20 11.4 7.6 7.6 0 0 1 35 15.2C35 25.2 20 34 20 34Z" />
                    </svg>
                  )}
                  <span className="calendar-num">{num(n)}</span>
                </span>
              ),
            )}
          </div>
          <Editable
            id="calendar.caption"
            label={isAr ? 'تاريخ المناسبة' : 'Date Caption'}
            editorKind="date"
            as="p"
            className="calendar-caption"
            value={displayDate}
            onChangeText={(v) => setConfig((p) => applyInlineDateSync(p, lang, v))}
          >
            {displayDate}
          </Editable>
          <a
            className="calendar-btn"
            href={calendarLink.href}
            onClick={(e) => {
              if (isAppleDevice()) {
                e.preventDefault();
                downloadIcsEvent({
                  title: `${getLoc(config.groom, lang)} ${config.showCoupleAmpersand ? `& ${getLoc(config.bride, lang)}` : ''}`,
                  description: `${getLoc(config.inviteMessage, lang)}\n${config.mapsUrl}`,
                  location: getLoc(config.venueName, lang),
                  startISO: config.eventDateISO,
                  filename: `${config.slug || 'nasj-invitation'}.ics`,
                });
              }
            }}
            {...(calendarLink.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <svg className="calendar-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
              <path d="M16 2.5v4M8 2.5v4M3 9.5h18M12 13v4M10 15h4" />
            </svg>
            <Editable
              id="calendar.addBtn"
              label={isAr ? 'زر الإضافة للتقويم' : 'Add to Calendar Button'}
              as="span"
              value={addBtn}
              onChangeText={(v) => setConfig((p) => ({ ...p, calendarAddBtn: { ...p.calendarAddBtn, [lang]: v } }))}
            >
              {addBtn}
            </Editable>
          </a>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Schedule ───────────────────────── */

export function Schedule() {
  const { t, lang, num } = useLang();
  const { st, studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig, isGuestView, isPreviewMode } = useLiveConfig();
  const canEdit = !isGuestView && !isPreviewMode;
  if (!config.sections.schedule) return null;

  const kicker = getLoc(config.scheduleKicker, lang);
  const title = getLoc(config.scheduleTitle, lang);

  const addScheduleItem = () => {
    setConfig((p) => ({
      ...p,
      schedule: [
        ...p.schedule,
        {
          id: `sched-${Date.now()}`,
          time: '9:00',
          meridiem: { en: 'PM', ar: 'مساءً', [lang]: lang === 'ar' ? 'مساءً' : 'PM' },
          title: { en: 'New Event', ar: 'فقرة جديدة', [lang]: lang === 'ar' ? 'فقرة جديدة' : 'New Event' },
          note: { en: 'Click to edit details', ar: 'اضغط لتعديل التفاصيل', [lang]: lang === 'ar' ? 'اضغط لتعديل التفاصيل' : 'Click to edit details' },
        },
      ],
    }));
  };

  const deleteScheduleItem = (id: string) => {
    setConfig((p) => ({
      ...p,
      schedule: p.schedule.filter((item) => item.id !== id),
    }));
  };

  return (
    <section className="section lang-fade" aria-label={t.schedule.aria}>
      <TornDivider variant={3} />
      <SectionHeading
        idPrefix="schedule"
        kicker={kicker}
        onChangeKicker={(v) => setConfig((p) => ({ ...p, scheduleKicker: { ...p.scheduleKicker, [lang]: v } }))}
        title={title}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, scheduleTitle: { ...p.scheduleTitle, [lang]: v } }))}
      />

      <div className="timeline">
        {config.schedule.map((item, i) => {
          const itemTitle = getLoc(item.title, lang);
          const itemNote = getLoc(item.note, lang);
          const itemMeridiem = getLoc(item.meridiem, lang);
          return (
            <Reveal key={item.id} delay={100 + i * 70}>
              <div className="timeline-item">
                <DiamondMark className="timeline-mark" />
                <p className="timeline-time">
                  <Editable
                    id={`sched.${item.id}.time`}
                    label={isAr ? 'توقيت الفقرة' : 'Event Time'}
                    editorKind="time"
                    scheduleItemId={item.id}
                    as="span"
                    className="foil-light"
                    value={item.time}
                    onChangeText={(v) =>
                      setConfig((p) => {
                        const updated = {
                          ...p,
                          schedule: p.schedule.map((s) => (s.id === item.id ? { ...s, time: v } : s)),
                        };
                        return i === 0 ? applyFirstScheduleTimeSync(updated, v, itemMeridiem) : updated;
                      })
                    }
                    onAddSibling={addScheduleItem}
                    addSiblingLabel={isAr ? 'إضافة فقرة' : 'Add Event'}
                    onDelete={() => deleteScheduleItem(item.id)}
                    deleteLabel={isAr ? 'حذف الفقرة' : 'Delete Event'}
                  >
                    {num(item.time)}
                  </Editable>
                  <Editable
                    id={`sched.${item.id}.meridiem`}
                    label={isAr ? 'صباحًا / مساءً' : 'AM / PM'}
                    editorKind="time"
                    scheduleItemId={item.id}
                    as="span"
                    value={itemMeridiem}
                    onChangeText={(v) =>
                      setConfig((p) => {
                        const updated = {
                          ...p,
                          schedule: p.schedule.map((s) =>
                            s.id === item.id ? { ...s, meridiem: { ...s.meridiem, [lang]: v } } : s,
                          ),
                        };
                        return i === 0 ? applyFirstScheduleTimeSync(updated, item.time, v) : updated;
                      })
                    }
                  >
                    <small>{itemMeridiem}</small>
                  </Editable>
                </p>
                <Editable
                  id={`sched.${item.id}.title`}
                  label={isAr ? 'عنوان الفقرة' : 'Event Title'}
                  as="p"
                  className="timeline-title"
                  value={itemTitle}
                  onChangeText={(v) =>
                    setConfig((p) => ({
                      ...p,
                      schedule: p.schedule.map((s) => (s.id === item.id ? { ...s, title: { ...s.title, [lang]: v } } : s)),
                    }))
                  }
                  onAddSibling={addScheduleItem}
                  addSiblingLabel={isAr ? 'إضافة فقرة' : 'Add Event'}
                  onDelete={() => deleteScheduleItem(item.id)}
                  deleteLabel={isAr ? 'حذف الفقرة' : 'Delete Event'}
                >
                  {itemTitle}
                </Editable>
                <Editable
                  id={`sched.${item.id}.note`}
                  label={isAr ? 'وصف الفقرة' : 'Event Description'}
                  as="p"
                  className="timeline-note"
                  multiline
                  value={itemNote}
                  onChangeText={(v) =>
                    setConfig((p) => ({
                      ...p,
                      schedule: p.schedule.map((s) => (s.id === item.id ? { ...s, note: { ...s.note, [lang]: v } } : s)),
                    }))
                  }
                  onAddSibling={addScheduleItem}
                  addSiblingLabel={isAr ? 'إضافة فقرة' : 'Add Event'}
                  onDelete={() => deleteScheduleItem(item.id)}
                  deleteLabel={isAr ? 'حذف الفقرة' : 'Delete Event'}
                >
                  {itemNote}
                </Editable>
              </div>
            </Reveal>
          );
        })}
      </div>

      {canEdit && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={addScheduleItem}
            className="studio-inline-add-btn"
          >
            {st.addScheduleEvent}
          </button>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── Venue ───────────────────────── */

export function Venue() {
  const { t, lang } = useLang();
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig } = useLiveConfig();
  if (!config.sections.venue) return null;

  const kicker = getLoc(config.venueKicker, lang);
  const title = getLoc(config.venueTitle, lang);
  const venueName = getLoc(config.venueName, lang);
  const venueDate = getLoc(config.venueDate, lang) || getLoc(config.displayDate, lang);
  const displayTime = getLoc(config.displayTime, lang);
  const venueBtn = getLoc(config.venueButton, lang);

  return (
    <section className="section lang-fade" aria-label={t.venue.aria}>
      <TornDivider variant={1} />
      <SectionHeading
        idPrefix="venue"
        kicker={kicker}
        onChangeKicker={(v) => setConfig((p) => ({ ...p, venueKicker: { ...p.venueKicker, [lang]: v } }))}
        title={title}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, venueTitle: { ...p.venueTitle, [lang]: v } }))}
      />

      <Reveal delay={120}>
        <div className="venue-arch">
          <div className="venue-arch__inner">
            <Editable
              id="venue.icon"
              label={isAr ? 'أيقونة المكان' : 'Venue Icon'}
              as="span"
              className="venue-medallion"
              iconValue={config.venueIcon || 'pin'}
              onChangeIcon={(icon) => setConfig((p) => ({ ...p, venueIcon: icon }))}
            >
              <GuidelineGlyph name={config.venueIcon || 'pin'} className="venue-medallion__icon" />
            </Editable>
            <Editable
              id="venue.name"
              label={isAr ? 'اسم القاعة / المكان' : 'Venue Name'}
              as="p"
              className="venue-name"
              value={venueName}
              onChangeText={(v) => setConfig((p) => ({ ...p, venueName: { ...p.venueName, [lang]: v } }))}
            >
              <span className="foil-light">{venueName}</span>
            </Editable>
            <Editable id="ornament.venue" label={isAr ? 'الزخرفة' : 'Ornament'} as="div" className="inline-block w-full">
              <FleuronRow center="star" className="venue-fleuron" />
            </Editable>
            <Editable
              id="venue.date"
              label={isAr ? 'تاريخ المكان' : 'Venue Date'}
              editorKind="date"
              as="p"
              className="venue-meta"
              value={venueDate}
              onChangeText={(v) => setConfig((p) => applyInlineDateSync(p, lang, v))}
            >
              {venueDate}
            </Editable>
            <Editable
              id="venue.time"
              label={isAr ? 'وقت الحفل' : 'Event Time'}
              editorKind="time"
              as="p"
              className="venue-meta venue-meta--time"
              value={displayTime}
              onChangeText={(v) => setConfig((p) => applyInlineTimeSync(p, lang, v))}
            >
              <>
                <ClockIcon className="venue-meta__icon" />
                {displayTime}
              </>
            </Editable>

            <a className="btn-foil venue-btn" href={config.mapsUrl} target="_blank" rel="noopener noreferrer">
              <span className="btn-foil__inner">
                <PinIcon className="btn-foil__icon" />
                <Editable
                  id="venue.btn"
                  label={isAr ? 'نص زر الموقع' : 'Map Button Text'}
                  as="span"
                  className="btn-foil__label"
                  value={venueBtn}
                  onChangeText={(v) => setConfig((p) => ({ ...p, venueButton: { ...p.venueButton, [lang]: v } }))}
                >
                  {venueBtn}
                </Editable>
              </span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Moments Together (Add / Delete Cards & Editable Icons) ───────────────────────── */

const VALID_GLYPHS = new Set<string>(SUGGESTED_ICONS.map((i) => i.id));
const FALLBACK_GLYPHS: GlyphName[] = ['rings', 'dresscode', 'music', 'sparkles'];
const toGlyph = (v: string | undefined, idx: number): GlyphName =>
  v && VALID_GLYPHS.has(v) ? (v as GlyphName) : FALLBACK_GLYPHS[idx % FALLBACK_GLYPHS.length];

export function Guidelines() {
  const { t, lang } = useLang();
  const { st, studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig, setActiveEdit, isGuestView, isPreviewMode } = useLiveConfig();
  const canEdit = !isGuestView && !isPreviewMode;
  if (!config.sections.guidelines) return null;

  const kicker = getLoc(config.momentsKicker, lang);
  const title = getLoc(config.momentsTitle, lang);
  const subtitle = getLoc(config.momentsSubtitle, lang);

  const addMomentCard = () => {
    const nextIdx = config.moments.length;
    setConfig((p) => ({
      ...p,
      moments: [
        ...p.moments,
        {
          id: `mom-${Date.now()}`,
          icon: FALLBACK_GLYPHS[nextIdx % FALLBACK_GLYPHS.length],
          title: { en: 'New Moment', ar: 'لحظة جديدة', [lang]: lang === 'ar' ? 'لحظة جديدة' : 'New Moment' },
          text: { en: 'Click here to write your own message.', ar: 'اضغط هنا لكتابة النص الخاص بك.', [lang]: lang === 'ar' ? 'اضغط هنا لكتابة النص الخاص بك.' : 'Click here to write your own message.' },
        },
      ],
    }));
  };

  const deleteMomentCard = (id: string) => {
    setConfig((p) => ({
      ...p,
      moments: p.moments.filter((m) => m.id !== id),
    }));
  };

  return (
    <section className="section lang-fade" aria-label={t.guidelines.aria}>
      <TornDivider variant={2} />
      <SectionHeading
        idPrefix="moments"
        kicker={kicker}
        onChangeKicker={(v) => setConfig((p) => ({ ...p, momentsKicker: { ...p.momentsKicker, [lang]: v } }))}
        title={title}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, momentsTitle: { ...p.momentsTitle, [lang]: v } }))}
        subtitle={subtitle}
        onChangeSubtitle={(v) => setConfig((p) => ({ ...p, momentsSubtitle: { ...p.momentsSubtitle, [lang]: v } }))}
      />

      <div className="guidelines">
        {config.moments.map((item, i) => {
          const cardTitle = getLoc(item.title, lang);
          const cardText = getLoc(item.text, lang);
          return (
            <Reveal key={item.id} delay={80 + i * 60}>
              <article className="glass-panel guideline relative">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => deleteMomentCard(item.id)}
                    className="studio-card-del-btn"
                    title={isAr ? 'حذف الكارت' : 'Delete this card'}
                    aria-label={isAr ? 'حذف الكارت' : 'Delete this card'}
                  >
                    ✕
                  </button>
                )}
                <Editable
                  id={`moment.${item.id}.icon`}
                  label={isAr ? 'أيقونة الكارت' : 'Card Icon'}
                  as="span"
                  className="guideline-medallion"
                  iconValue={toGlyph(item.icon, i)}
                  onChangeIcon={(nextIcon) =>
                    setConfig((p) => ({
                      ...p,
                      moments: p.moments.map((m) => (m.id === item.id ? { ...m, icon: nextIcon } : m)),
                    }))
                  }
                >
                  <GuidelineGlyph name={toGlyph(item.icon, i)} className="guideline-icon" />
                </Editable>
                <Editable
                  id={`moment.${item.id}.title`}
                  label={isAr ? 'عنوان الكارت' : 'Card Title'}
                  as="h3"
                  className="guideline-title"
                  value={cardTitle}
                  onChangeText={(v) =>
                    setConfig((p) => ({
                      ...p,
                      moments: p.moments.map((m) => (m.id === item.id ? { ...m, title: { ...m.title, [lang]: v } } : m)),
                    }))
                  }
                  onAddSibling={addMomentCard}
                  addSiblingLabel={isAr ? 'إضافة كارت' : 'Add Card'}
                  onDelete={() => deleteMomentCard(item.id)}
                  deleteLabel={isAr ? 'حذف الكارت' : 'Delete Card'}
                >
                  {cardTitle}
                </Editable>
                {cardText && (
                  <Editable
                    id={`moment.${item.id}.text`}
                    label={isAr ? 'وصف الكارت' : 'Card Description'}
                    as="p"
                    className="guideline-text"
                    multiline
                    value={cardText}
                    onChangeText={(v) =>
                      setConfig((p) => ({
                        ...p,
                        moments: p.moments.map((m) => (m.id === item.id ? { ...m, text: { ...m.text, [lang]: v } } : m)),
                      }))
                    }
                    onAddSibling={addMomentCard}
                    addSiblingLabel={isAr ? 'إضافة كارت' : 'Add Card'}
                    onDelete={() => deleteMomentCard(item.id)}
                    deleteLabel={isAr ? 'حذف الكارت' : 'Delete Card'}
                  >
                    {cardText}
                  </Editable>
                )}
                {item.dressCode && item.dressCode.length > 0 && (
                  <div className="dresscode-groups">
                    {item.dressCode.map((group, gi) => {
                      const groupText = getLoc(group.text, lang);
                      return (
                        <div key={gi} className="dresscode-group">
                          {gi > 0 && <div className="dresscode-divider" aria-hidden="true" />}
                          <Editable
                            id={`moment.${item.id}.dc.${gi}.text`}
                            label={isAr ? 'مجموعة ألوان الملابس' : 'Dress Code Group'}
                            as="p"
                            className="guideline-text dresscode-text"
                            value={groupText}
                            onChangeText={(v) =>
                              setConfig((p) => ({
                                ...p,
                                moments: p.moments.map((m) =>
                                  m.id === item.id && m.dressCode
                                    ? {
                                        ...m,
                                        dressCode: m.dressCode.map((dg, idx) =>
                                          idx === gi ? { ...dg, text: { ...dg.text, [lang]: v } } : dg,
                                        ),
                                      }
                                    : m,
                                ),
                              }))
                            }
                          >
                            {groupText}
                          </Editable>
                          <div className="dresscode-swatches" role="list">
                            {group.swatches.map((swatch, si) => {
                              const swatchLabel = getLoc(swatch.label, lang);
                              const updateSwatchHex = (hex: string) =>
                                setConfig((p) => ({
                                  ...p,
                                  moments: p.moments.map((m) =>
                                    m.id === item.id && m.dressCode
                                      ? {
                                          ...m,
                                          dressCode: m.dressCode.map((dg, idx) =>
                                            idx === gi
                                              ? {
                                                  ...dg,
                                                  swatches: dg.swatches.map((sw, sIdx) =>
                                                    sIdx === si ? { ...sw, color: hex } : sw,
                                                  ),
                                                }
                                              : dg,
                                          ),
                                        }
                                      : m,
                                  ),
                                }));

                              const deleteSwatch =
                                group.swatches.length > 1
                                  ? () =>
                                      setConfig((p) => ({
                                        ...p,
                                        moments: p.moments.map((m) =>
                                          m.id === item.id && m.dressCode
                                            ? {
                                                ...m,
                                                dressCode: m.dressCode.map((dg, idx) =>
                                                  idx === gi
                                                    ? {
                                                        ...dg,
                                                        swatches: dg.swatches.filter((_, sIdx) => sIdx !== si),
                                                      }
                                                    : dg,
                                                ),
                                              }
                                            : m,
                                        ),
                                      }))
                                  : undefined;

                              return (
                                <span key={`${gi}-${si}`} role="listitem" className="dresscode-chip">
                                  <button
                                    type="button"
                                    disabled={!canEdit}
                                    onClick={(e) => {
                                      if (!canEdit) return;
                                      e.stopPropagation();
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      setActiveEdit({
                                        id: `moment.${item.id}.dc.${gi}.dot.${si}`,
                                        label: `${st.dressCodeColorLabel} (${swatchLabel})`,
                                        swatchColor: swatch.color,
                                        onChangeSwatchColor: updateSwatchHex,
                                        onDelete: deleteSwatch,
                                        rect: {
                                          top: rect.top,
                                          left: rect.left,
                                          width: rect.width,
                                          height: rect.height,
                                        },
                                      });
                                    }}
                                    className={`dresscode-dot${canEdit ? ' cursor-pointer hover:scale-125 transition-transform ring-1 ring-black/15' : ''}`}
                                    style={{ backgroundColor: swatch.color }}
                                    title={canEdit ? `${st.edClickHint}: ${st.dressCodeColorLabel}` : undefined}
                                    aria-label={canEdit ? st.dressCodeColorLabel : undefined}
                                  />
                                  <Editable
                                    id={`moment.${item.id}.dc.${gi}.sw.${si}`}
                                    label={isAr ? 'اسم اللون' : 'Color Name'}
                                    as="span"
                                    className="dresscode-label"
                                    value={swatchLabel}
                                    onChangeText={(v) =>
                                      setConfig((p) => ({
                                        ...p,
                                        moments: p.moments.map((m) =>
                                          m.id === item.id && m.dressCode
                                            ? {
                                                ...m,
                                                dressCode: m.dressCode.map((dg, idx) =>
                                                  idx === gi
                                                    ? {
                                                        ...dg,
                                                        swatches: dg.swatches.map((sw, sIdx) =>
                                                          sIdx === si ? { ...sw, label: { ...sw.label, [lang]: v } } : sw,
                                                        ),
                                                      }
                                                    : dg,
                                                ),
                                              }
                                            : m,
                                        ),
                                      }))
                                    }
                                    onDelete={deleteSwatch}
                                  >
                                    {swatchLabel}
                                  </Editable>
                                </span>
                              );
                            })}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfig((p) => ({
                                    ...p,
                                    moments: p.moments.map((m) =>
                                      m.id === item.id && m.dressCode
                                        ? {
                                            ...m,
                                            dressCode: m.dressCode.map((dg, idx) =>
                                              idx === gi
                                                ? {
                                                    ...dg,
                                                    swatches: [
                                                      ...dg.swatches,
                                                      {
                                                        color: '#C5A880',
                                                        label: {
                                                          en: 'Gold',
                                                          ar: 'ذهبي',
                                                          fr: 'Or',
                                                          de: 'Gold',
                                                          es: 'Dorado',
                                                          tr: 'Altın',
                                                          it: 'Oro',
                                                        },
                                                      },
                                                    ],
                                                  }
                                                : dg,
                                            ),
                                          }
                                        : m,
                                    ),
                                  }))
                                }
                                className="dresscode-chip cursor-pointer text-[11px] font-bold hover:opacity-80"
                                title={st.addColorSwatch}
                              >
                                {st.addColorSwatch}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>

      {canEdit && (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={addMomentCard} className="studio-inline-add-btn">
            {st.addBoxToSection}
          </button>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── Custom User-Added Sections ───────────────────────── */

export function CustomSections() {
  const { lang } = useLang();
  const { st, studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig, isGuestView, isPreviewMode } = useLiveConfig();
  const canEdit = !isGuestView && !isPreviewMode;
  if (!config.customSections || config.customSections.length === 0) return null;

  return (
    <>
      {config.customSections.map((sec, idx) => {
        const kicker = getLoc(sec.kicker, lang);
        const title = getLoc(sec.title, lang);
        const subtitle = getLoc(sec.subtitle, lang);

        const addCard = () => {
          setConfig((p) => ({
            ...p,
            customSections: p.customSections.map((s) =>
              s.id === sec.id
                ? {
                    ...s,
                    cards: [
                      ...s.cards,
                      {
                        id: `card-${Date.now()}`,
                        title: { en: 'New Item', ar: 'عنصر جديد', [lang]: lang === 'ar' ? 'عنصر جديد' : 'New Item' },
                        text: { en: 'Click to edit text.', ar: 'اضغط لتعديل النص.', [lang]: lang === 'ar' ? 'اضغط لتعديل النص.' : 'Click to edit text.' },
                      },
                    ],
                  }
                : s,
            ),
          }));
        };

        const deleteCard = (cardId: string) => {
          setConfig((p) => ({
            ...p,
            customSections: p.customSections.map((s) => (s.id === sec.id ? { ...s, cards: s.cards.filter((c) => c.id !== cardId) } : s)),
          }));
        };

        const deleteSection = () => {
          setConfig((p) => ({
            ...p,
            customSections: p.customSections.filter((s) => s.id !== sec.id),
          }));
        };

        return (
          <section key={sec.id} className="section lang-fade" aria-label={title}>
            <TornDivider variant={((idx % 3) + 1) as 1 | 2 | 3} />
            <SectionHeading
              idPrefix={`custom.${sec.id}`}
              kicker={kicker}
              onChangeKicker={(v) =>
                setConfig((p) => ({
                  ...p,
                  customSections: p.customSections.map((s) => (s.id === sec.id ? { ...s, kicker: { ...s.kicker, [lang]: v } } : s)),
                }))
              }
              title={title}
              onChangeTitle={(v) =>
                setConfig((p) => ({
                  ...p,
                  customSections: p.customSections.map((s) => (s.id === sec.id ? { ...s, title: { ...s.title, [lang]: v } } : s)),
                }))
              }
              subtitle={subtitle}
              onChangeSubtitle={(v) =>
                setConfig((p) => ({
                  ...p,
                  customSections: p.customSections.map((s) => (s.id === sec.id ? { ...s, subtitle: { ...s.subtitle, [lang]: v } } : s)),
                }))
              }
            />

            <div className="guidelines">
              {sec.cards.map((card, cIdx) => {
                const cTitle = getLoc(card.title, lang);
                const cText = getLoc(card.text, lang);
                return (
                  <Reveal key={card.id} delay={80 + cIdx * 60}>
                    <article className="glass-panel guideline relative">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => deleteCard(card.id)}
                          className="studio-card-del-btn"
                          title={isAr ? 'حذف الكارت' : 'Delete card'}
                          aria-label={isAr ? 'حذف الكارت' : 'Delete card'}
                        >
                          ✕
                        </button>
                      )}
                      <Editable
                        id={`custom.${sec.id}.${card.id}.icon`}
                        label={isAr ? 'أيقونة الكارت' : 'Card Icon'}
                        as="span"
                        className="guideline-medallion"
                        iconValue={toGlyph(card.icon, cIdx)}
                        onChangeIcon={(nextIcon) =>
                          setConfig((p) => ({
                            ...p,
                            customSections: p.customSections.map((s) =>
                              s.id === sec.id
                                ? { ...s, cards: s.cards.map((c) => (c.id === card.id ? { ...c, icon: nextIcon } : c)) }
                                : s,
                            ),
                          }))
                        }
                      >
                        <GuidelineGlyph name={toGlyph(card.icon, cIdx)} className="guideline-icon" />
                      </Editable>
                      <Editable
                        id={`custom.${sec.id}.${card.id}.title`}
                        label={isAr ? 'عنوان الكارت' : 'Card Title'}
                        as="h3"
                        className="guideline-title"
                        value={cTitle}
                        onChangeText={(v) =>
                          setConfig((p) => ({
                            ...p,
                            customSections: p.customSections.map((s) =>
                              s.id === sec.id
                                ? { ...s, cards: s.cards.map((c) => (c.id === card.id ? { ...c, title: { ...c.title, [lang]: v } } : c)) }
                                : s,
                            ),
                          }))
                        }
                        onAddSibling={addCard}
                        addSiblingLabel={isAr ? 'إضافة كارت' : 'Add Box'}
                        onDelete={() => deleteCard(card.id)}
                        deleteLabel={isAr ? 'حذف الكارت' : 'Delete Box'}
                      >
                        {cTitle}
                      </Editable>
                      <Editable
                        id={`custom.${sec.id}.${card.id}.text`}
                        label={isAr ? 'نص الكارت' : 'Card Text'}
                        as="p"
                        className="guideline-text"
                        multiline
                        value={cText}
                        onChangeText={(v) =>
                          setConfig((p) => ({
                            ...p,
                            customSections: p.customSections.map((s) =>
                              s.id === sec.id
                                ? { ...s, cards: s.cards.map((c) => (c.id === card.id ? { ...c, text: { ...c.text, [lang]: v } } : c)) }
                                : s,
                            ),
                          }))
                        }
                        onAddSibling={addCard}
                        addSiblingLabel={isAr ? 'إضافة كارت' : 'Add Box'}
                        onDelete={() => deleteCard(card.id)}
                        deleteLabel={isAr ? 'حذف الكارت' : 'Delete Box'}
                      >
                        {cText}
                      </Editable>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {canEdit && (
              <div className="mt-5 flex items-center justify-center gap-2">
                <button type="button" onClick={addCard} className="studio-inline-add-btn">
                  {st.addBox}
                </button>
                <button type="button" onClick={deleteSection} className="studio-inline-del-btn">
                  {st.deleteSection}
                </button>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

/* ───────────────────────── With Love & Gratitude ───────────────────────── */

export function Gratitude() {
  const { t, lang } = useLang();
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig } = useLiveConfig();
  if (!config.sections.gratitude) return null;

  const fullPhone = `${(config.whatsappCountryCode || '').replace(/\D/g, '')}${(config.whatsappLocalNumber || '').replace(/^0+/, '').replace(/\D/g, '')}` || config.whatsappNumber.replace(/\D/g, '');
  const rsvpHref = `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodeURIComponent(getLoc(config.rsvpMessage, lang))}`;

  const title = getLoc(config.gratitudeTitle, lang);
  const text = getLoc(config.gratitudeText, lang);
  const rsvpLabel = getLoc(config.rsvpLabel, lang);
  const rsvpNote = getLoc(config.rsvpNote, lang);

  return (
    <section className="section gratitude lang-fade" aria-label={t.gratitude.aria}>
      <TornDivider variant={3} />
      <SectionHeading
        idPrefix="gratitude"
        title={title}
        onChangeTitle={(v) => setConfig((p) => ({ ...p, gratitudeTitle: { ...p.gratitudeTitle, [lang]: v } }))}
      />
      <Reveal delay={100}>
        <div className="glass-panel gratitude-card">
          <Editable
            id="gratitude.text"
            label={isAr ? 'رسالة الشكر' : 'Gratitude Message'}
            as="p"
            className="gratitude-text"
            multiline
            value={text}
            onChangeText={(v) => setConfig((p) => ({ ...p, gratitudeText: { ...p.gratitudeText, [lang]: v } }))}
          >
            {text}
          </Editable>
          <Editable id="ornament.gratitude" label={isAr ? 'الزخرفة' : 'Ornament'} as="div" className="inline-block w-full">
            <FleuronRow center="heart" className="fleuron-row fleuron-row--tight" />
          </Editable>
        </div>
      </Reveal>

      {/* RSVP Wax Seal Button is VIP-exclusive (hidden on Basic Plan / الباقة الأساسية) */}
      {config.plan === 'vip' && (
        <Reveal delay={180}>
          <div className="rsvp-seal-wrap">
            <RsvpSeal className="rsvp-seal-btn" href={rsvpHref}>
              <Editable
                id="gratitude.rsvpLabel"
                label={isAr ? 'نص زر تأكيد الحضور' : 'RSVP Button Text'}
                as="span"
                className="rsvp-seal-label"
                value={rsvpLabel}
                onChangeText={(v) => setConfig((p) => ({ ...p, rsvpLabel: { ...p.rsvpLabel, [lang]: v } }))}
              >
                {rsvpLabel}
              </Editable>
            </RsvpSeal>
            <Editable
              id="gratitude.rsvpNote"
              label={isAr ? 'ملاحظة تأكيد الحضور' : 'RSVP Note'}
              as="p"
              className="rsvp-note"
              value={rsvpNote}
              onChangeText={(v) => setConfig((p) => ({ ...p, rsvpNote: { ...p.rsvpNote, [lang]: v } }))}
            >
              {rsvpNote}
            </Editable>
          </div>
        </Reveal>
      )}
    </section>
  );
}

/* ───────────────────────── Footer — clean, locked Store CTA button ───────────────────────── */

// Store / Customizer website URL where visitors can buy & design their own invitation.
// Override via VITE_STORE_URL in .env if hosting a separate storefront domain.
const STORE_CTA_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_STORE_URL ||
  (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/');

export function Footer() {
  const { t, lang } = useLang();
  const { studioLang } = useStudioLang();
  const isAr = studioLang === 'ar';
  const { config, setConfig } = useLiveConfig();
  const [copied, setCopied] = useState(false);

  const groom = getLoc(config.groom, lang);
  const bride = getLoc(config.bride, lang);
  const ampText = getLoc(config.coupleAmpersand, lang, t.hero.amp);
  const footerDate = getLoc(config.venueDate, lang) || getLoc(config.displayDate, lang);
  const venueName = getLoc(config.venueName, lang);

  const onShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: t.docTitle,
          text: `${groom}${config.showCoupleAmpersand ? ` ${t.hero.amp} ${bride}` : ''} — ${footerDate}`,
          url: shareUrl,
        });
        return;
      } catch {
        /* fallback */
      }
    }
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore */
    }
  };

  return (
    <footer className="footer-luxury bg-[#2D3A2E] text-white pt-10 pb-8 px-4 text-center relative z-10 lang-fade">
      <TornDivider variant={4} tone="dark" className="torn-divider--footer" />
      <Reveal>
          <div className="max-w-[420px] mx-auto">
            {/* Couple / Event Names */}
            <p className="footer-couple-names text-2xl sm:text-3xl font-serif text-white tracking-widest mb-2 font-medium">
              <Editable
                id="footer.groom"
                label={isAr ? 'الاسم الأول في الفوتر' : 'Footer First Name'}
                as="span"
                value={groom}
                onChangeText={(v) => setConfig((p) => ({ ...p, groom: { ...p.groom, [lang]: v } }))}
              >
                {groom}
              </Editable>
              {config.showCoupleAmpersand && (
                <>
                  <Editable
                    id="footer.amp"
                    label={isAr ? 'علامة الربط (&)' : 'Ampersand (&)'}
                    as="span"
                    value={ampText}
                    onChangeText={(v) =>
                      setConfig((p) => ({
                        ...p,
                        coupleAmpersand: { ...p.coupleAmpersand, [lang]: v },
                      }))
                    }
                  >
                    <i className="mx-2 font-normal italic opacity-90">{ampText}</i>
                  </Editable>
                  <Editable
                    id="footer.bride"
                    label={isAr ? 'الاسم الثاني في الفوتر' : 'Footer Second Name'}
                    as="span"
                    value={bride}
                    onChangeText={(v) => setConfig((p) => ({ ...p, bride: { ...p.bride, [lang]: v } }))}
                  >
                    {bride}
                  </Editable>
                </>
              )}
            </p>

            {/* Date & Venue */}
            <p className="footer-meta text-xs uppercase tracking-[0.2em] text-white/90 mb-5 font-medium">
              <Editable
                id="footer.date"
                label={isAr ? 'تاريخ المناسبة' : 'Event Date'}
                editorKind="date"
                as="span"
                value={footerDate}
                onChangeText={(v) => setConfig((p) => applyInlineDateSync(p, lang, v))}
              >
                {footerDate}
              </Editable>
              {' · '}
              <Editable
                id="footer.venue"
                label={isAr ? 'اسم القاعة / المكان' : 'Venue Name'}
                as="span"
                value={venueName}
                onChangeText={(v) => setConfig((p) => ({ ...p, venueName: { ...p.venueName, [lang]: v } }))}
              >
                {venueName}
              </Editable>
            </p>

            {/* Share Invitation */}
            <button type="button" className="footer-share-btn" onClick={onShare}>
              <svg className="footer-share-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {copied ? (
                  <path d="M5 13l4 4L19 7" />
                ) : (
                  <>
                    <circle cx="18" cy="5" r="2.5" />
                    <circle cx="6" cy="12" r="2.5" />
                    <circle cx="18" cy="19" r="2.5" />
                    <path d="M8.3 13.3l7.4 4.4M15.7 6.3l-7.4 4.4" />
                  </>
                )}
              </svg>
              <span>{copied ? t.footer.copied : t.footer.share}</span>
            </button>

            <div className="w-20 h-[1px] bg-white/20 mx-auto mb-6" />

            {/* Credits */}
            <p className="footer-credits text-xs text-white/80 mb-5 flex items-center justify-center gap-1">
              <span>{t.footer.credits}</span>
              <span className="text-white/90" aria-hidden="true">&#x2665;&#xFE0E;</span>
            </p>

            {/* Locked, Non-Editable Store CTA Button ("صمم دعوتك") */}
            <div className="footer-inquiry">
              <a
                href={STORE_CTA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-whatsapp-btn"
              >
                <svg className="footer-whatsapp-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                <span>{t.footer.inquiryCta}</span>
              </a>
            </div>
          </div>
        </Reveal>
      </footer>
  );
}

/* ───────────────────────── Language toggle (auto-hides if only 1 language) ───────────────────────── */

export function LangToggle({ visible = true }: { visible?: boolean }) {
  const { t, nextLanguage, hasMultipleLanguages, toggle } = useLang();
  if (!visible || !hasMultipleLanguages || !nextLanguage) return null;
  return (
    <button
      type="button"
      className={`lang-btn${visible ? ' is-visible' : ''}`}
      onClick={toggle}
      aria-label={t.toggle.aria}
      lang={nextLanguage.code}
    >
      <svg className="lang-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.8" />
        <path d="M3.4 12h17.2M12 3.2c2.4 2.4 3.6 5.4 3.6 8.8s-1.2 6.4-3.6 8.8M12 3.2C9.6 5.6 8.4 8.6 8.4 12s1.2 6.4 3.6 8.8" />
      </svg>
      <span className="lang-btn__label">{t.toggle.label}</span>
    </button>
  );
}

/* ───────────────────────── Music toggle ───────────────────────── */

export function MusicToggle({ status, visible, onToggle }: { status: MusicStatus; visible: boolean; onToggle: () => void }) {
  const { t } = useLang();
  const { config } = useLiveConfig();
  const playing = status === 'playing';
  const [toast, setToast] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (!visible || !playing) {
      setToast(false);
      return;
    }
    if (shown.current) return;
    shown.current = true;
    setToast(true);
    const timer = window.setTimeout(() => setToast(false), 3200);
    return () => window.clearTimeout(timer);
  }, [playing, visible]);

  if (!visible || config.plan !== 'vip' || !config.music.enabled) return null;

  return (
    <div className={`music${visible ? ' is-visible' : ''}`}>
      {toast && (
        <span className="music-toast is-shown" role="status" lang="en" onClick={() => setToast(false)}>
          <NoteIcon className="music-toast__icon" />
          <span>
            {config.music.title} <em>— {config.music.artist}</em>
          </span>
        </span>
      )}
      <button
        type="button"
        className={`music-btn${playing ? ' is-playing' : ''}`}
        onClick={onToggle}
        aria-label={playing ? t.music.mute : t.music.play}
        aria-pressed={playing}
      >
        <span className="eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <svg className="music-slash" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19 19 5" />
        </svg>
      </button>
    </div>
  );
}
