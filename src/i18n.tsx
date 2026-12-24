import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushAutoTranslations } from './lib/autoTranslate';
import { getLoc, useLiveConfig, type LanguageOption } from './liveConfig';

export type Lang = string;

export interface Dict {
  docTitle: string;
  toggle: { label: string; aria: string };
  openAria: string;
  hero: { amp: string; scrollDown: string };
  countdown: { aria: string; units: [string, string, string, string]; done: string };
  calendar: { aria: string; weekdays: string[]; weddingDay: string };
  schedule: { aria: string };
  venue: { aria: string };
  guidelines: { aria: string };
  gratitude: { aria: string };
  footer: {
    share: string;
    copied: string;
    credits: string;
    inquiryCta: string;
  };
  music: { play: string; mute: string };
}

const CHROME_DICTS: Record<string, Omit<Dict, 'docTitle' | 'toggle' | 'openAria'>> = {
  en: {
    hero: { amp: '&', scrollDown: 'Scroll down to view the invitation' },
    countdown: { aria: 'Countdown to the event', units: ['Days', 'Hours', 'Minutes', 'Seconds'], done: 'Today, we celebrate' },
    calendar: { aria: 'Save the date', weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], weddingDay: 'Event day' },
    schedule: { aria: 'Schedule' },
    venue: { aria: 'Venue' },
    guidelines: { aria: 'Moments together' },
    gratitude: { aria: 'With love and gratitude' },
    footer: { share: 'Share Invitation', copied: 'Link Copied', credits: 'Crafted with love · نَسج. NASJ', inquiryCta: 'Create Yours' },
    music: { play: 'Play background music', mute: 'Mute background music' },
  },
  ar: {
    hero: { amp: '&', scrollDown: 'انتقل إلى تفاصيل الدعوة' },
    countdown: { aria: 'العد التنازلي للمناسبة', units: ['أيام', 'ساعات', 'دقائق', 'ثوانٍ'], done: 'اليوم نحتفل' },
    calendar: { aria: 'احفظوا التاريخ', weekdays: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], weddingDay: 'يوم المناسبة' },
    schedule: { aria: 'البرنامج' },
    venue: { aria: 'القاعة' },
    guidelines: { aria: 'لحظات تجمعنا' },
    gratitude: { aria: 'مع خالص الحب والامتنان' },
    footer: { share: 'مشاركة الدعوة', copied: 'تم نسخ الرابط', credits: 'صُمم بكل حب · نَسج. NASJ', inquiryCta: 'صمّم دعوتك' },
    music: { play: 'تشغيل الموسيقى', mute: 'كتم الموسيقى' },
  },
  fr: {
    hero: { amp: '&', scrollDown: 'Faites défiler pour voir l’invitation' },
    countdown: { aria: 'Compte à rebours', units: ['Jours', 'Heures', 'Min', 'Sec'], done: 'Aujourd’hui, nous célébrons' },
    calendar: { aria: 'Réservez la date', weekdays: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'], weddingDay: 'Jour de l’événement' },
    schedule: { aria: 'Programme' },
    venue: { aria: 'Lieu' },
    guidelines: { aria: 'Moments' },
    gratitude: { aria: 'Avec amour' },
    footer: { share: 'Partager l’invitation', copied: 'Lien copié', credits: 'Créé avec amour · نَسج. NASJ', inquiryCta: 'Créez votre invitation' },
    music: { play: 'Jouer la musique', mute: 'Couper le son' },
  },
  de: {
    hero: { amp: '&', scrollDown: 'Nach unten scrollen' },
    countdown: { aria: 'Countdown', units: ['Tage', 'Std', 'Min', 'Sek'], done: 'Heute feiern wir' },
    calendar: { aria: 'Datum merken', weekdays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], weddingDay: 'Veranstaltungstag' },
    schedule: { aria: 'Zeitplan' },
    venue: { aria: 'Ort' },
    guidelines: { aria: 'Highlights' },
    gratitude: { aria: 'Mit Liebe' },
    footer: { share: 'Einladung teilen', copied: 'Link kopiert', credits: 'Mit Liebe gestaltet · نَسج. NASJ', inquiryCta: 'Eigene Einladung gestalten' },
    music: { play: 'Musik abspielen', mute: 'Stummschalten' },
  },
  es: {
    hero: { amp: '&', scrollDown: 'Desliza hacia abajo' },
    countdown: { aria: 'Cuenta regresiva', units: ['Días', 'Horas', 'Min', 'Seg'], done: 'Hoy celebramos' },
    calendar: { aria: 'Reserva la fecha', weekdays: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], weddingDay: 'Día del evento' },
    schedule: { aria: 'Programa' },
    venue: { aria: 'Lugar' },
    guidelines: { aria: 'Momentos' },
    gratitude: { aria: 'Con amor' },
    footer: { share: 'Compartir invitación', copied: 'Enlace copiado', credits: 'Creado con amor · نَسج. NASJ', inquiryCta: 'Diseña tu invitación' },
    music: { play: 'Reproducir música', mute: 'Silenciar' },
  },
  tr: {
    hero: { amp: '&', scrollDown: 'Aşağı kaydırın' },
    countdown: { aria: 'Geri sayım', units: ['Gün', 'Saat', 'Dak', 'San'], done: 'Bugün kutluyoruz' },
    calendar: { aria: 'Tarihi kaydedin', weekdays: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], weddingDay: 'Etkinlik günü' },
    schedule: { aria: 'Program' },
    venue: { aria: 'Mekan' },
    guidelines: { aria: 'Anlar' },
    gratitude: { aria: 'Sevgiyle' },
    footer: { share: 'Davetiyeyi Paylaş', copied: 'Bağlantı kopyalandı', credits: 'Sevgiyle tasarlandı · نَسج. NASJ', inquiryCta: 'Kendi Davetiyeni Tasarla' },
    music: { play: 'Müziği çal', mute: 'Sessize al' },
  },
  it: {
    hero: { amp: '&', scrollDown: 'Scorri verso il basso' },
    countdown: { aria: 'Conto alla rovescia', units: ['Giorni', 'Ore', 'Min', 'Sec'], done: 'Oggi festeggiamo' },
    calendar: { aria: 'Salva la data', weekdays: ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'], weddingDay: 'Giorno dell’evento' },
    schedule: { aria: 'Programma' },
    venue: { aria: 'Luogo' },
    guidelines: { aria: 'Momenti' },
    gratitude: { aria: 'Con amore' },
    footer: { share: 'Condividi invito', copied: 'Link copiato', credits: 'Creato con amore · نَسج. NASJ', inquiryCta: 'Crea il tuo invito' },
    music: { play: 'Riproduci musica', mute: 'Disattiva audio' },
  },
};

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const STORAGE_KEY = 'invite-lang-v2';

interface LangValue {
  lang: Lang;
  activeLanguage: LanguageOption;
  nextLanguage: LanguageOption | null;
  hasMultipleLanguages: boolean;
  dir: 'ltr' | 'rtl';
  t: Dict;
  num: (value: string | number) => string;
  toggle: () => void;
  switchLang: (target: Lang) => void;
}

const LangContext = createContext<LangValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const { config, isGuestView } = useLiveConfig();
  const languages = config.languages.length > 0 ? config.languages : [{ code: 'en', name: 'English', shortLabel: 'EN', dir: 'ltr' as const }];

  const [lang, setLang] = useState<Lang>(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q && languages.some((l) => l.code === q)) return q;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && languages.some((l) => l.code === saved)) return saved;
    } catch {
      /* private mode */
    }
    return languages[0].code;
  });

  const busy = useRef(false);

  // If the user removes the currently active language, fall back to the first active language
  useEffect(() => {
    if (!languages.some((l) => l.code === lang)) {
      setLang(languages[0].code);
    }
  }, [languages, lang]);

  const activeLanguage = useMemo(
    () => languages.find((l) => l.code === lang) ?? languages[0],
    [languages, lang],
  );

  const nextLanguage = useMemo(() => {
    if (languages.length <= 1) return null;
    const idx = languages.findIndex((l) => l.code === activeLanguage.code);
    return languages[(idx + 1) % languages.length];
  }, [languages, activeLanguage.code]);

  const dict = useMemo<Dict>(() => {
    const chrome = CHROME_DICTS[activeLanguage.code] ?? CHROME_DICTS.en;
    const groom = getLoc(config.groom, activeLanguage.code);
    const bride = getLoc(config.bride, activeLanguage.code);
    const title = getLoc(config.inviteTitle, activeLanguage.code);
    const names = config.showCoupleAmpersand && bride ? `${groom} ${chrome.hero.amp} ${bride}` : groom;
    return {
      ...chrome,
      docTitle: `${names} · ${title}`,
      openAria: `${title} — ${names}`,
      toggle: {
        label: nextLanguage ? nextLanguage.shortLabel : activeLanguage.shortLabel,
        aria: nextLanguage ? `Switch language to ${nextLanguage.name}` : activeLanguage.name,
      },
    };
  }, [activeLanguage, nextLanguage, config.groom, config.bride, config.inviteTitle, config.showCoupleAmpersand]);

  useEffect(() => {
    if (isGuestView) {
      const html = document.documentElement;
      html.lang = activeLanguage.code;
      html.dir = activeLanguage.dir;
      document.title = dict.docTitle;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, activeLanguage.code);
    } catch {
      /* ignore */
    }
  }, [isGuestView, activeLanguage, dict.docTitle]);

  const switchLang = useCallback(
    (next: Lang) => {
      if (busy.current || next === activeLanguage.code) return;
      flushAutoTranslations();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setLang(next);
        return;
      }
      busy.current = true;
      const html = document.documentElement;
      html.classList.add('is-lang-switching');
      window.setTimeout(() => setLang(next), 220);
      window.setTimeout(() => {
        html.classList.remove('is-lang-switching');
        busy.current = false;
      }, 300);
    },
    [activeLanguage.code],
  );

  const toggle = useCallback(() => {
    if (!nextLanguage) return;
    switchLang(nextLanguage.code);
  }, [nextLanguage, switchLang]);

  const value = useMemo<LangValue>(
    () => ({
      lang: activeLanguage.code,
      activeLanguage,
      nextLanguage,
      hasMultipleLanguages: languages.length > 1,
      dir: activeLanguage.dir,
      t: dict,
      num: (v) => (activeLanguage.code === 'ar' ? String(v).replace(/\d/g, (d) => AR_DIGITS[Number(d)]) : String(v)),
      toggle,
      switchLang,
    }),
    [activeLanguage, nextLanguage, languages.length, dict, toggle, switchLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>');
  return ctx;
}
