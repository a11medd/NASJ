import { useEffect, useMemo, useState } from 'react';
import type { ClockTimeValue } from '../lib/dateSync';
import { useStudioLang } from '../studioI18n';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const toAr = (v: string | number) => String(v).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
] as const;

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const WEEKDAYS_AR = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'] as const;
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

interface EditorialCalendarPickerProps {
  value: { year: number; monthIndex: number; day: number };
  onChange: (next: { year: number; monthIndex: number; day: number }) => void;
}

/**
 * Interactive NASJ Calendar Picker:
 * - Pick any Month (dropdown + prev/next arrows)
 * - Pick or type ANY 4-digit Year (1900–9999, zero cap!)
 * - Tap any Day in the 7-column calendar grid
 */
export function EditorialCalendarPicker({ value, onChange }: EditorialCalendarPickerProps) {
  const { studioLang, studioDir } = useStudioLang();
  const isAr = studioLang === 'ar';
  const [yearDraft, setYearDraft] = useState(String(value.year));

  useEffect(() => {
    setYearDraft(String(value.year));
  }, [value.year]);

  const months = isAr ? MONTHS_AR : MONTHS_EN;
  const weekdays = isAr ? WEEKDAYS_AR : WEEKDAYS_EN;

  const cells = useMemo(() => {
    const firstDow = new Date(Date.UTC(value.year, value.monthIndex, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(value.year, value.monthIndex + 1, 0)).getUTCDate();
    return [...Array<null>(firstDow).fill(null), ...Array.from({ length: totalDays }, (_, i) => i + 1)];
  }, [value.year, value.monthIndex]);

  const commitYear = (nextYear: number) => {
    const clamped = Math.min(9999, Math.max(1900, nextYear));
    setYearDraft(String(clamped));
    const maxDay = new Date(clamped, value.monthIndex + 1, 0).getDate();
    onChange({ year: clamped, monthIndex: value.monthIndex, day: Math.min(value.day, maxDay) });
  };

  const shiftMonth = (delta: number) => {
    const dt = new Date(value.year, value.monthIndex + delta, 1);
    const y = Math.min(9999, Math.max(1900, dt.getFullYear()));
    const m = dt.getMonth();
    setYearDraft(String(y));
    const maxDay = new Date(y, m + 1, 0).getDate();
    onChange({ year: y, monthIndex: m, day: Math.min(value.day, maxDay) });
  };

  return (
    <div
      dir={studioDir}
      className="rounded-2xl border border-[#DFD3C3] bg-[#F8F4EC] p-3 space-y-2.5 select-none"
    >
      {/* Month & Open Year Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
          className="nasj-pressable w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#D9C7B0] text-[#182437] text-xs font-bold flex items-center justify-center hover:border-[#C45116] cursor-pointer shrink-0"
        >
          {isAr ? '›' : '‹'}
        </button>

        <select
          aria-label={isAr ? 'الشهر' : 'Month'}
          value={value.monthIndex}
          onChange={(e) => {
            const m = Number(e.target.value);
            const maxDay = new Date(value.year, m + 1, 0).getDate();
            onChange({ year: value.year, monthIndex: m, day: Math.min(value.day, maxDay) });
          }}
          className="flex-1 min-w-0 rounded-xl border border-[#D9C7B0] bg-[#FFFDF9] px-2 py-1 text-xs font-bold text-[#182437] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C45116]/30"
        >
          {months.map((m, i) => (
            <option key={m} value={i}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="number"
          dir="ltr"
          min={1900}
          max={9999}
          aria-label={isAr ? 'السنة' : 'Year'}
          value={yearDraft}
          onChange={(e) => {
            const raw = e.target.value;
            setYearDraft(raw);
            const parsed = Number(raw);
            if (/^\d{4}$/.test(raw) && parsed >= 1900 && parsed <= 9999) {
              const maxDay = new Date(parsed, value.monthIndex + 1, 0).getDate();
              onChange({ year: parsed, monthIndex: value.monthIndex, day: Math.min(value.day, maxDay) });
            }
          }}
          onBlur={() => {
            const parsed = Number(yearDraft);
            if (Number.isFinite(parsed) && parsed >= 1900 && parsed <= 9999) {
              commitYear(parsed);
            } else {
              setYearDraft(String(value.year));
            }
          }}
          className="w-[70px] rounded-xl border border-[#D9C7B0] bg-[#FFFDF9] px-2 py-1 text-xs font-mono font-bold text-center text-[#182437] focus:outline-none focus:ring-2 focus:ring-[#C45116]/30"
        />

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label={isAr ? 'الشهر التالي' : 'Next month'}
          className="nasj-pressable w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#D9C7B0] text-[#182437] text-xs font-bold flex items-center justify-center hover:border-[#C45116] cursor-pointer shrink-0"
        >
          {isAr ? '‹' : '›'}
        </button>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((wd) => (
          <span key={wd} className="text-[10px] font-bold text-[#5A6475] py-0.5">
            {wd}
          </span>
        ))}
      </div>

      {/* Interactive Day Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((dayNum, idx) =>
          dayNum === null ? (
            <span key={`blank-${idx}`} className="h-7" aria-hidden="true" />
          ) : (
            <button
              key={dayNum}
              type="button"
              onClick={() => onChange({ year: value.year, monthIndex: value.monthIndex, day: dayNum })}
              className="nasj-pressable h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center transition cursor-pointer"
              style={
                dayNum === value.day
                  ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                  : { backgroundColor: '#FFFDF9', color: '#182437' }
              }
            >
              {isAr ? toAr(dayNum) : dayNum}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

interface EditorialTimePickerProps {
  value: ClockTimeValue;
  onChange: (next: ClockTimeValue) => void;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const SIXTY = Array.from({ length: 60 }, (_, i) => i);

/**
 * Interactive NASJ Clock Picker:
 * - Choose Hour (1–12), Minutes (00–59), Seconds (00–59), and AM / PM (صباحاً / مساءً)
 * - Syncs immediately with the live Countdown timer and all 7 languages!
 */
export function EditorialTimePicker({ value, onChange }: EditorialTimePickerProps) {
  const { studioLang, studioDir } = useStudioLang();
  const isAr = studioLang === 'ar';

  const isPm = value.hours24 >= 12;
  const hour12 = value.hours24 % 12 === 0 ? 12 : value.hours24 % 12;

  const setHour12 = (nextH12: number, pm: boolean) => {
    const h24 = pm ? (nextH12 === 12 ? 12 : nextH12 + 12) : nextH12 === 12 ? 0 : nextH12;
    onChange({ ...value, hours24: h24 });
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const fmtNum = (n: number) => (isAr ? toAr(pad2(n)) : pad2(n));

  return (
    <div
      dir={studioDir}
      className="rounded-2xl border border-[#DFD3C3] bg-[#F8F4EC] p-3 space-y-2.5 select-none"
    >
      {/* Live Clock Readout + AM/PM Pill */}
      <div className="flex items-center justify-between gap-2">
        <div
          dir="ltr"
          className="inline-flex items-center gap-1 rounded-xl bg-[#FFFDF9] border border-[#D9C7B0] px-3 py-1.5 font-mono text-sm font-extrabold text-[#182437] tabular-nums"
        >
          <span>{fmtNum(hour12)}</span>
          <span className="text-[#C45116]">:</span>
          <span>{fmtNum(value.minutes)}</span>
          <span className="text-[#C45116]">:</span>
          <span>{fmtNum(value.seconds)}</span>
        </div>

        {/* AM / PM Switch (Navy default -> Orange selected) */}
        <div className="inline-grid grid-cols-2 gap-1 rounded-full bg-[#182437] p-1">
          <button
            type="button"
            onClick={() => setHour12(hour12, false)}
            className="nasj-pressable rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
            style={
              !isPm
                ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                : { backgroundColor: 'transparent', color: 'rgba(248, 244, 236, 0.85)' }
            }
          >
            {isAr ? 'صباحًا' : 'AM'}
          </button>
          <button
            type="button"
            onClick={() => setHour12(hour12, true)}
            className="nasj-pressable rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
            style={
              isPm
                ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                : { backgroundColor: 'transparent', color: 'rgba(248, 244, 236, 0.85)' }
            }
          >
            {isAr ? 'مساءً' : 'PM'}
          </button>
        </div>
      </div>

      {/* Hour / Minute / Second Selectors */}
      <div className="grid grid-cols-3 gap-2" dir="ltr">
        <div>
          <label className="block text-[10px] font-bold text-[#5A6475] text-center mb-1">
            {isAr ? 'الساعة' : 'Hour'}
          </label>
          <select
            aria-label={isAr ? 'الساعة' : 'Hour'}
            value={hour12}
            onChange={(e) => setHour12(Number(e.target.value), isPm)}
            className="w-full rounded-xl border border-[#D9C7B0] bg-[#FFFDF9] px-2 py-1.5 text-xs font-mono font-bold text-center text-[#182437] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C45116]/30"
          >
            {HOURS_12.map((h) => (
              <option key={h} value={h}>
                {fmtNum(h)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[#5A6475] text-center mb-1">
            {isAr ? 'الدقائق' : 'Min'}
          </label>
          <select
            aria-label={isAr ? 'الدقائق' : 'Minutes'}
            value={value.minutes}
            onChange={(e) => onChange({ ...value, minutes: Number(e.target.value) })}
            className="w-full rounded-xl border border-[#D9C7B0] bg-[#FFFDF9] px-2 py-1.5 text-xs font-mono font-bold text-center text-[#182437] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C45116]/30"
          >
            {SIXTY.map((m) => (
              <option key={m} value={m}>
                {fmtNum(m)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[#5A6475] text-center mb-1">
            {isAr ? 'الثواني' : 'Sec'}
          </label>
          <select
            aria-label={isAr ? 'الثواني' : 'Seconds'}
            value={value.seconds}
            onChange={(e) => onChange({ ...value, seconds: Number(e.target.value) })}
            className="w-full rounded-xl border border-[#D9C7B0] bg-[#FFFDF9] px-2 py-1.5 text-xs font-mono font-bold text-center text-[#182437] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C45116]/30"
          >
            {SIXTY.map((s) => (
              <option key={s} value={s}>
                {fmtNum(s)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
