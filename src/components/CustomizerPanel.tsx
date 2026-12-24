import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from '../i18n';
import { checkFawaterkOrderStatus, publishInvitation } from '../lib/cloudBackend';
import { derivePaletteFromHex } from '../lib/colorTheme';
import { buildInvitationFaviconDataUrl } from '../lib/favicon';
import { applyLiveThemeToDom } from '../lib/liveDomTheme';
import {
  fetchPreviewForCuratedSong,
  matchCuratedSongs,
  searchBilingualSongs,
  type CuratedSong,
  type SongCategory,
  type SongResultItem,
} from '../lib/songLibrary';
import {
  getOrCreateOrderId,
  isOrderPaid,
  markOrderPaid,
  type PaymentMethodId,
} from '../lib/paymentGate';
import {
  AVAILABLE_LANGUAGES,
  buildOccasionPatch,
  COUNTRY_CODES,
  encodeLiveConfig,
  FONT_OPTIONS,
  getLoc,
  getOccasionCoverImage,
  OCCASION_PRESETS,
  useLiveConfig,
  type LanguageOption,
  type LiveConfig,
  type OccasionId,
  type PlanTier,
  type SectionVisibility,
} from '../liveConfig';
import { STUDIO_LANGUAGES, useStudioLang, type StudioLangCode } from '../studioI18n';
import { BrandLogo } from './BrandLogo';
import { readPhotoFileAsConfigPatch } from './PhotoEditorModal';
import { ProColorPicker } from './ProColorPicker';
import { PRICING_PACKAGES } from './StorefrontModal';

const CheckoutModal = lazy(() => import('./CheckoutModal').then((m) => ({ default: m.CheckoutModal })));

const THEME_SWATCHES = [
  { hex: '#182437', label: 'NASJ Navy / كحلي نَسج' },
  { hex: '#2D3A2E', label: 'Royal Olive / زيتوني ملكي' },
  { hex: '#C45116', label: 'NASJ Terracotta / برتقالي نَسج' },
  { hex: '#8B1E32', label: 'Crimson Burgundy / نبيتي ملكي' },
  { hex: '#7A5C38', label: 'Champagne Gold / ذهبي شامبين' },
  { hex: '#4A2C5A', label: 'Royal Plum / بنفسجي فاخر' },
];

const SEAL_SWATCHES = [
  { hex: '#F2F4F1', label: 'Ivory Pearl' },
  { hex: '#E8D5B0', label: 'Champagne Gold' },
  { hex: '#E5C6C8', label: 'Blush Rose' },
  { hex: '#D8DDE6', label: 'Silver Mist' },
  { hex: '#8B1E32', label: 'Burgundy Wax' },
  { hex: '#2D3A2E', label: 'Olive Wax' },
  { hex: '#1B2A4A', label: 'Navy Wax' },
];

const BG_SWATCHES = [
  { hex: '#ffffff', label: 'Pure White' },
  { hex: '#faf7f2', label: 'Warm Ivory' },
  { hex: '#fdf6f7', label: 'Soft Blush' },
  { hex: '#f4f7fb', label: 'Soft Mist' },
  { hex: '#f4f7f5', label: 'Soft Sage' },
];

const ALT_BG_SWATCHES = [
  { hex: '#f8faf7', label: 'Soft Sage' },
  { hex: '#f2ece2', label: 'Sand Cream' },
  { hex: '#f7eaec', label: 'Rose Tint' },
  { hex: '#e9eff7', label: 'Mist Tint' },
  { hex: '#f5f5f4', label: 'Stone Tint' },
];

const CARD_SWATCHES = [
  { hex: '#ffffff', label: 'Pure White' },
  { hex: '#fcfbf8', label: 'Warm Cream' },
  { hex: '#f8faf7', label: 'Soft Sage' },
  { hex: '#fdf7f8', label: 'Soft Blush' },
  { hex: '#f5f8fc', label: 'Ice Mist' },
];

const SONG_CATEGORY_KEYS: SongCategory[] = ['all', 'ar', 'birthday', 'graduation', 'baby_shower', 'en'];

type StepId = 1 | 2 | 3 | 4;

export function CustomizerPanel({
  onPreviewMusic,
  onBackToStart,
  onPlanChange,
  onCloseMobile,
  paidVersion = 0,
  onPaymentVerified,
}: {
  onPreviewMusic: (url: string) => void;
  onBackToStart: () => void;
  onPlanChange: (plan: PlanTier) => void;
  onCloseMobile?: () => void;
  paidVersion?: number;
  onPaymentVerified: () => void;
}) {
  const { config, setConfig, draftSavedAt, resetDraft } = useLiveConfig();
  const { lang, switchLang } = useLang();
  const { studioLang, setStudioLang, studioDir, st } = useStudioLang();
  const isAr = studioLang === 'ar';

  const photoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<StepId>(1);
  const [copied, setCopied] = useState(false);
  const [addLangCode, setAddLangCode] = useState('fr');

  // Bilingual Song Library + Category Filters + Cross-Language Search
  const [songQuery, setSongQuery] = useState('');
  const [songCategory, setSongCategory] = useState<SongCategory>('all');
  const [songLoading, setSongLoading] = useState(false);
  const [songResults, setSongResults] = useState<SongResultItem[]>([]);
  const [songError, setSongError] = useState('');
  const [loadingCuratedId, setLoadingCuratedId] = useState<string | null>(null);

  // In-site checkout modal, payment gate & short-link publisher
  const [orderId] = useState<string>(() => getOrCreateOrderId());
  const [checkoutMethod, setCheckoutMethod] = useState<PaymentMethodId | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string>('');
  const [publishing, setPublishing] = useState(false);
  const [fwBanner, setFwBanner] = useState<{ kind: 'checking' | 'paid' | 'pending' | 'fail'; orderId: string } | null>(null);
  const paid = useMemo(() => isOrderPaid(orderId), [orderId, paidVersion]);

  const update = (patch: Partial<LiveConfig>) => setConfig((prev) => ({ ...prev, ...patch }));

  const applyPrimaryThemeColor = (hex: string, bg?: string, surfaceAlt?: string) => {
    const derived = derivePaletteFromHex(hex);
    setConfig((prev) => {
      const cleanedStyles = { ...prev.elementStyles };
      for (const k of Object.keys(cleanedStyles)) {
        if (cleanedStyles[k]?.color) {
          cleanedStyles[k] = { ...cleanedStyles[k], color: undefined };
        }
      }
      return {
        ...prev,
        elementStyles: cleanedStyles,
        theme: {
          ...prev.theme,
          ...derived,
          ...(bg ? { bg } : {}),
          ...(surfaceAlt ? { surfaceAlt } : {}),
        },
      };
    });
  };

  const applyOccasion = (occasionId: OccasionId) => {
    const patch = buildOccasionPatch(occasionId);
    setConfig((prev) => ({
      ...prev,
      ...patch,
      music:
        prev.plan === 'basic'
          ? { ...(patch.music || prev.music), enabled: false, url: '' }
          : patch.music || prev.music,
    }));
  };

  const handlePlanSelect = (plan: PlanTier) => {
    if (plan === 'basic') {
      update({
        plan,
        languages: [config.languages[0] || AVAILABLE_LANGUAGES[0]],
        music: { ...config.music, enabled: false, url: '' },
      });
    } else {
      update({
        plan,
        music: { ...config.music, enabled: true },
      });
    }
    onPlanChange(plan);
  };

  const handleRemoveLanguage = (code: string) => {
    if (config.languages.length <= 1) return;
    update({ languages: config.languages.filter((l) => l.code !== code) });
  };

  const handleReplaceLanguage = (index: number, newCode: string) => {
    const found = AVAILABLE_LANGUAGES.find((l) => l.code === newCode);
    if (!found) return;
    if (config.languages.some((l, idx) => idx !== index && l.code === newCode)) return;
    const next: LanguageOption[] = config.languages.map((l, idx) => (idx === index ? found : l));
    update({ languages: next });
    if (config.languages[index]?.code === lang) switchLang(found.code);
  };

  const handleAddCustomSection = () => {
    const newId = `sec-${Date.now()}`;
    setConfig((prev) => ({
      ...prev,
      customSections: [
        ...prev.customSections,
        {
          id: newId,
          kicker: {
            en: 'Special Note',
            ar: 'ملاحظة خاصة',
            fr: 'Note Spéciale',
            de: 'Besonderer Hinweis',
            es: 'Nota Especial',
            tr: 'Özel Not',
            it: 'Nota Speciale',
          },
          title: {
            en: 'New Section',
            ar: 'قسم جديد',
            fr: 'Nouvelle Section',
            de: 'Neuer Abschnitt',
            es: 'Nueva Sección',
            tr: 'Yeni Bölüm',
            it: 'Nuova Sezione',
          },
          subtitle: {
            en: 'Click any text to edit it',
            ar: 'اضغط على أي نص لتعديله',
            fr: 'Cliquez sur un texte pour le modifier',
            de: 'Auf beliebigen Text klicken zum Bearbeiten',
            es: 'Haz clic en cualquier texto para editarlo',
            tr: 'Düzenlemek için herhangi bir metne tıklayın',
            it: 'Clicca su qualsiasi testo per modificarlo',
          },
          cards: [
            {
              id: `card-${Date.now()}-1`,
              title: { en: 'First Box', ar: 'المربع الأول', fr: 'Première Carte', de: 'Erste Karte', es: 'Primera Tarjeta', tr: 'İlk Kart', it: 'Prima Scheda' },
              text: {
                en: 'Write your details here.',
                ar: 'اكتب التفاصيل الخاصة بك هنا.',
                fr: 'Écrivez vos détails ici.',
                de: 'Schreiben Sie Ihre Details hier.',
                es: 'Escribe tus detalles aquí.',
                tr: 'Detaylarınızı buraya yazın.',
                it: 'Scrivi qui i tuoi dettagli.',
              },
            },
            {
              id: `card-${Date.now()}-2`,
              title: { en: 'Second Box', ar: 'المربع الثاني', fr: 'Deuxième Carte', de: 'Zweite Karte', es: 'Segunda Tarjeta', tr: 'İkinci Kart', it: 'Seconda Scheda' },
              text: {
                en: 'Add or delete boxes anytime.',
                ar: 'يمكنك إضافة أو حذف أي مربع.',
                fr: 'Ajoutez ou supprimez des cartes librement.',
                de: 'Karten jederzeit hinzufügen oder löschen.',
                es: 'Añade o elimina tarjetas en cualquier momento.',
                tr: 'Kartları dilediğiniz zaman ekleyin veya silin.',
                it: 'Aggiungi o elimina schede in qualsiasi momento.',
              },
            },
          ],
        },
      ],
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const patch = await readPhotoFileAsConfigPatch(file);
    if (patch) update(patch);
    e.target.value = '';
  };

  const handleSongSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = songQuery.trim();
    if (!q) {
      setSongResults([]);
      setSongError('');
      return;
    }
    setSongLoading(true);
    setSongError('');
    try {
      const merged = await searchBilingualSongs(q, songCategory);
      setSongResults(merged);
      if (merged.length === 0 && matchCuratedSongs(q, songCategory).length === 0) {
        setSongError(st.s3SongNoResults);
      }
    } catch {
      setSongError(st.s3SongSearchErr);
    } finally {
      setSongLoading(false);
    }
  };

  const handleSelectSearchedSong = (track: SongResultItem) => {
    update({
      music: {
        enabled: true,
        title: track.trackName,
        artist: track.artistName,
        url: track.isBundledDefault ? '' : track.previewUrl,
      },
    });
    onPreviewMusic(track.isBundledDefault ? '' : track.previewUrl);
  };

  const handleSelectCuratedSong = async (song: CuratedSong) => {
    setLoadingCuratedId(song.id);
    const url = await fetchPreviewForCuratedSong(song);
    setLoadingCuratedId(null);
    update({
      music: {
        enabled: true,
        title: isAr ? `${song.titleAr} (${song.titleEn})` : song.titleEn,
        artist: isAr ? song.artistAr : song.artistEn,
        url,
      },
    });
    onPreviewMusic(url);
  };

  const matchedCurated = useMemo(
    () => matchCuratedSongs(songQuery, songCategory),
    [songQuery, songCategory],
  );

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '');
    update({
      music: {
        enabled: true,
        title: cleanName,
        artist: st.s3SongCustomArtist,
        url: objUrl,
      },
    });
    onPreviewMusic(objUrl);
    e.target.value = '';
  };

  const handleResetDefaultSong = () => {
    const occPreset = OCCASION_PRESETS.find((o) => o.id === config.occasion) || OCCASION_PRESETS[0];
    update({
      music: {
        enabled: true,
        title: occPreset.defaultMusic.title,
        artist: occPreset.defaultMusic.artist,
        url: '',
      },
    });
    onPreviewMusic('');
  };

  const getOrPublishShareUrl = useCallback(async (): Promise<string> => {
    if (publishedUrl) return publishedUrl;
    setPublishing(true);
    try {
      const res = await publishInvitation(config, orderId);
      setPublishedUrl(res.shortUrl);
      return res.shortUrl;
    } catch {
      const encoded = encodeLiveConfig(config);
      return `${window.location.origin}${window.location.pathname}#invite=${encoded}`;
    } finally {
      setPublishing(false);
    }
  }, [config, orderId, publishedUrl]);

  const verifyFawaterkOrderNow = useCallback(
    async (targetOrderId: string, maxAttempts = 1) => {
      setFwBanner({ kind: 'checking', orderId: targetOrderId });
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const res = await checkFawaterkOrderStatus(targetOrderId);
        if (res.ok && res.paid) {
          markOrderPaid(targetOrderId);
          if (targetOrderId !== orderId) {
            markOrderPaid(orderId);
          }
          try {
            window.localStorage.removeItem('nasj-pending-fawaterk-order-v1');
          } catch {
            /* ignore */
          }
          onPaymentVerified();
          setFwBanner({ kind: 'paid', orderId: targetOrderId });
          void getOrPublishShareUrl();
          return true;
        }
        if (attempt < maxAttempts - 1) {
          await new Promise((r) => window.setTimeout(r, 2400));
        }
      }
      setFwBanner({ kind: 'pending', orderId: targetOrderId });
      return false;
    },
    [getOrPublishShareUrl, onPaymentVerified, orderId],
  );

  // Automatically verify Fawaterk return URL (?paid_order=INV-XXXXXX&fw_status=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const returnedOrder = params.get('paid_order');
    const fwStatus = params.get('fw_status');

    if (returnedOrder) {
      setStep(4);
      // Clean query params so refresh won't re-trigger unnecessarily
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);

      if (fwStatus === 'fail') {
        setFwBanner({ kind: 'fail', orderId: returnedOrder });
        return;
      }

      void verifyFawaterkOrderNow(returnedOrder, fwStatus === 'success' ? 5 : 2);
      return;
    }

    // If customer had a pending Fawry/Wallet Fawaterk order, check silently once on load
    try {
      const pendingOrder = window.localStorage.getItem('nasj-pending-fawaterk-order-v1');
      if (pendingOrder && !isOrderPaid(orderId)) {
        void checkFawaterkOrderStatus(pendingOrder).then((res) => {
          if (res.ok && res.paid) {
            markOrderPaid(pendingOrder);
            markOrderPaid(orderId);
            window.localStorage.removeItem('nasj-pending-fawaterk-order-v1');
            onPaymentVerified();
            setFwBanner({ kind: 'paid', orderId: pendingOrder });
          }
        });
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyShareLink = async () => {
    if (!paid) return;
    const url = await getOrPublishShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt(st.s4CopyLink, url);
    }
  };

  const handleOpenUnlockedLink = async () => {
    if (!paid) return;
    const url = await getOrPublishShareUrl();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const hiddenElementsCount = Object.values(config.elementStyles).filter((s) => s.hidden).length;
  const availableToAdd = AVAILABLE_LANGUAGES.filter((l) => !config.languages.some((a) => a.code === l.code));
  const selectedPkg = PRICING_PACKAGES.find((p) => p.id === config.plan) || PRICING_PACKAGES[1];
  const activeCoverPhoto = config.portraitUrl || getOccasionCoverImage(config.occasion);
  const dynamicFaviconPreview = useMemo(() => buildInvitationFaviconDataUrl(config), [config]);

  const inputCls =
    'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-800/20';
  const labelCls = 'block text-[11px] font-semibold text-stone-700 mb-1';

  return (
    <>
      <aside
        className="h-full overflow-y-auto flex flex-col font-sans"
        style={{ backgroundColor: '#FFFDF9', borderRight: '1px solid #D9C7B0' }}
        dir={studioDir}
      >
        {/* Sticky Top Header with NASJ Classic Editorial Branding */}
        <div
          className="p-3.5 sticky top-0 z-20 space-y-2.5"
          style={{ backgroundColor: '#F8F4EC', borderBottom: '1px solid #D9C7B0' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <BrandLogo size="sm" tone="dark" />
              <p className="text-[10.5px] leading-snug truncate mt-0.5" style={{ color: '#5A6475' }}>
                {st.studioSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <select
                aria-label={st.siteLangLabel}
                title={st.siteLangLabel}
                value={studioLang}
                onChange={(e) => setStudioLang(e.target.value as StudioLangCode)}
                className="rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none"
                style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
              >
                {STUDIO_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              {onCloseMobile && (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close"
                  className="lg:hidden rounded-lg px-2 py-1 text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBackToStart}
              className="flex-1 rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer transition"
              style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
            >
              {st.changeTemplatePlanBtn}
            </button>
            <button
              type="button"
              onClick={resetDraft}
              title={st.resetTemplateBtn}
              className="shrink-0 rounded-xl px-2.5 py-1.5 text-[10.5px] font-bold cursor-pointer transition hover:bg-red-50 hover:text-red-700"
              style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#5A6475' }}
            >
              {st.resetTemplateBtn}
            </button>
          </div>

          {draftSavedAt && (
            <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
              <span>{st.autoSavedLabel}</span>
            </p>
          )}

          {/* 4-Step Guided Onboarding Stepper */}
          <div className="grid grid-cols-4 gap-1">
            {([1, 2, 3, 4] as StepId[]).map((sId, idx) => (
              <button
                key={sId}
                type="button"
                onClick={() => setStep(sId)}
                className="rounded-xl py-1.5 px-1 text-[10px] font-bold cursor-pointer transition text-center"
                style={
                  step === sId
                    ? { backgroundColor: '#182437', color: '#F8F4EC', border: '1px solid #C45116' }
                    : step > sId
                      ? { backgroundColor: 'rgba(196, 81, 22, 0.1)', color: '#C45116', border: '1px solid rgba(196, 81, 22, 0.35)' }
                      : { backgroundColor: '#FFFDF9', color: '#455064', border: '1px solid #D9C7B0' }
                }
              >
                {st.steps[idx]}
              </button>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-4 space-y-4 flex-1">
          {/* ─── STEP 1: Plan, Occasion, Invitation Languages & Names ─── */}
          {step === 1 && (
            <>
              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-2">
                <p className="text-xs font-bold text-stone-900">{st.s1PlanTitle}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRICING_PACKAGES.map((pkg) => {
                    const active = config.plan === pkg.id;
                    const pkgName = pkg.id === 'basic' ? st.pkgBasicName : st.pkgVipName;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handlePlanSelect(pkg.id)}
                        className={`rounded-xl p-2 text-start border transition cursor-pointer ${
                          active
                            ? 'bg-[#182437] text-[#F8F4EC] border-[#C45116] shadow-xs'
                            : 'bg-[#FFFDF9] text-[#182437] border-[#D9C7B0] hover:border-[#182437]'
                        }`}
                      >
                        <span className="block text-[11px] font-bold">{pkgName}</span>
                        <span className={`block text-[10px] ${active ? 'text-white/80' : 'text-stone-500'}`}>
                          {pkg.priceEgp} {st.s4Currency}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {config.plan === 'basic' && (
                  <p className="text-[10.5px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    {st.s1BasicNote}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">{st.s1OccasionTitle}</p>
                <select
                  className={inputCls}
                  value={config.occasion}
                  onChange={(e) => applyOccasion(e.target.value as OccasionId)}
                >
                  {OCCASION_PRESETS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {st.occasionLabels[o.id]}
                    </option>
                  ))}
                </select>
                <p className="text-[10.5px] text-stone-500">{st.s1OccasionHint}</p>
                <label className="flex items-center justify-between text-[11px] text-stone-700 pt-1 cursor-pointer">
                  <span>{st.s1TwoNames}</span>
                  <input
                    type="checkbox"
                    className="accent-[#C45116] cursor-pointer"
                    checked={config.showCoupleAmpersand}
                    onChange={(e) => update({ showCoupleAmpersand: e.target.checked })}
                  />
                </label>
              </div>

              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">{st.s1InviteLangsTitle}</span>
                  <span className="text-[10px] text-stone-500">
                    {config.languages.length === 1 ? st.s1SingleLang : st.s1Bilingual}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {config.languages.map((l, idx) => (
                    <div key={l.code} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => switchLang(l.code)}
                        className={`px-2 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                          lang === l.code
                            ? 'bg-[#182437] text-[#F8F4EC] border-[#182437]'
                            : 'bg-white text-[#182437] border-[#D9C7B0] hover:bg-[#F8F4EC]'
                        }`}
                      >
                        {l.shortLabel}
                      </button>
                      <select
                        className="flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-900"
                        value={l.code}
                        onChange={(e) => handleReplaceLanguage(idx, e.target.value)}
                      >
                        {AVAILABLE_LANGUAGES.map((opt) => (
                          <option
                            key={opt.code}
                            value={opt.code}
                            disabled={config.languages.some((existing, i) => i !== idx && existing.code === opt.code)}
                          >
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      {config.languages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLanguage(l.code)}
                          className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-2 py-1.5 text-[11px] font-semibold hover:bg-red-100 cursor-pointer"
                          aria-label="Remove language"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {config.plan === 'vip' && config.languages.length < 2 && availableToAdd.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-1.5 border-t border-stone-200">
                    <select
                      className="flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-900"
                      value={availableToAdd.some((a) => a.code === addLangCode) ? addLangCode : availableToAdd[0].code}
                      onChange={(e) => setAddLangCode(e.target.value)}
                    >
                      {availableToAdd.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const target = availableToAdd.some((a) => a.code === addLangCode) ? addLangCode : availableToAdd[0].code;
                        const found = AVAILABLE_LANGUAGES.find((x) => x.code === target);
                        if (found) update({ languages: [...config.languages, found] });
                      }}
                      className="rounded-lg bg-[#C45116] text-[#F8F4EC] px-2.5 py-1.5 text-[11px] font-semibold hover:brightness-110 cursor-pointer"
                    >
                      {st.s1AddLang}
                    </button>
                  </div>
                )}

                {config.plan === 'basic' && (
                  <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                    {st.s1BasicLangNote}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">{st.s1NamesTitle}</p>
                {config.languages.map((l) => (
                  <div key={l.code} className="grid grid-cols-2 gap-2">
                    <div className={config.showCoupleAmpersand ? '' : 'col-span-2'}>
                      <label className={labelCls}>
                        {config.showCoupleAmpersand ? `${st.s1FirstName} (${l.shortLabel})` : `${st.s1MainTitle} (${l.shortLabel})`}
                      </label>
                      <input
                        dir={l.dir}
                        className={inputCls}
                        value={getLoc(config.groom, l.code)}
                        onChange={(e) => update({ groom: { ...config.groom, [l.code]: e.target.value } })}
                      />
                    </div>
                    {config.showCoupleAmpersand && (
                      <div>
                        <label className={labelCls}>
                          {st.s1SecondName} ({l.shortLabel})
                        </label>
                        <input
                          dir={l.dir}
                          className={inputCls}
                          value={getLoc(config.bride, l.code)}
                          onChange={(e) => update({ bride: { ...config.bride, [l.code]: e.target.value } })}
                        />
                      </div>
                    )}
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className={config.showCoupleAmpersand ? '' : 'col-span-2'}>
                    <label className={labelCls}>
                      {config.showCoupleAmpersand ? st.s1SealLeft : st.s1SealSingle}
                    </label>
                    <input
                      dir="ltr"
                      maxLength={2}
                      className={inputCls}
                      value={config.monogramLeft}
                      onChange={(e) => update({ monogramLeft: e.target.value.toUpperCase() })}
                    />
                  </div>
                  {config.showCoupleAmpersand && (
                    <div>
                      <label className={labelCls}>{st.s1SealRight}</label>
                      <input
                        dir="ltr"
                        maxLength={2}
                        className={inputCls}
                        value={config.monogramRight}
                        onChange={(e) => update({ monogramRight: e.target.value.toUpperCase() })}
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ─── STEP 2: Date, Venue, WhatsApp RSVP (VIP) & Sections ─── */}
          {step === 2 && (
            <>
              <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">{st.s2DateVenueTitle}</p>
                <div>
                  <label className={labelCls}>{st.s2EventDateLabel}</label>
                  <input
                    dir="ltr"
                    type="datetime-local"
                    className={inputCls}
                    value={config.eventDateISO.slice(0, 16)}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const dt = new Date(e.target.value);
                      update({
                        eventDateISO: `${e.target.value}:00+02:00`,
                        calendar: { year: dt.getFullYear(), monthIndex: dt.getMonth(), day: dt.getDate() },
                      });
                    }}
                  />
                </div>

                {config.languages.map((l) => (
                  <div key={l.code}>
                    <label className={labelCls}>
                      {st.s2VenueName} ({l.shortLabel})
                    </label>
                    <input
                      dir={l.dir}
                      className={inputCls}
                      value={getLoc(config.venueName, l.code)}
                      onChange={(e) => update({ venueName: { ...config.venueName, [l.code]: e.target.value } })}
                    />
                  </div>
                ))}

                <div>
                  <label className={labelCls}>{st.s2MapsUrl}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={config.mapsUrl}
                    onChange={(e) => update({ mapsUrl: e.target.value })}
                  />
                </div>
              </div>

              {config.plan === 'vip' ? (
                <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-3 space-y-2">
                  <label className="block text-xs font-bold text-emerald-950">{st.s2RsvpTitle}</label>
                  <div className="flex gap-1.5" dir="ltr">
                    <select
                      aria-label="Country code"
                      className="w-[120px] shrink-0 rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs text-stone-900"
                      value={config.whatsappCountryCode}
                      onChange={(e) => {
                        const code = e.target.value;
                        const cleanLocal = (config.whatsappLocalNumber || '').replace(/^0+/, '').replace(/\D/g, '');
                        update({
                          whatsappCountryCode: code,
                          whatsappNumber: `${code}${cleanLocal}`,
                        });
                      }}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.iso} value={c.dial}>
                          +{c.dial} ({c.iso})
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="1001234567"
                      className={inputCls}
                      value={config.whatsappLocalNumber}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d]/g, '');
                        const cleanLocal = raw.replace(/^0+/, '');
                        update({
                          whatsappLocalNumber: raw,
                          whatsappNumber: `${config.whatsappCountryCode}${cleanLocal}`,
                        });
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-1.5">
                  <p className="text-xs font-bold text-stone-800">{st.s2RsvpVipOnly}</p>
                  <button
                    type="button"
                    onClick={() => handlePlanSelect('vip')}
                    className="rounded-lg bg-[#C45116] text-[#F8F4EC] px-3 py-1.5 text-[11px] font-bold hover:brightness-110 cursor-pointer"
                  >
                    {st.s2UpgradeVip}
                  </button>
                </div>
              )}

              <div className="rounded-2xl border border-stone-200 p-3 space-y-2">
                <p className="text-xs font-bold text-stone-900">{st.s2SectionsTitle}</p>
                {(Object.keys(st.s2SectionLabels) as Array<keyof SectionVisibility>).map((key) => (
                  <label key={key} className="flex items-center justify-between text-xs text-stone-700 py-0.5 cursor-pointer">
                    <span>{st.s2SectionLabels[key]}</span>
                    <input
                      type="checkbox"
                      className="accent-[#C45116] cursor-pointer"
                      checked={config.sections[key]}
                      onChange={(e) => update({ sections: { ...config.sections, [key]: e.target.checked } })}
                    />
                  </label>
                ))}

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">{st.s2CustomSections}</span>
                  <button
                    type="button"
                    onClick={handleAddCustomSection}
                    className="rounded-lg bg-[#C45116] text-[#F8F4EC] px-2.5 py-1 text-[11px] font-semibold hover:brightness-110 cursor-pointer"
                  >
                    {st.s2AddSection}
                  </button>
                </div>
                {config.customSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-2.5 py-1.5"
                  >
                    <span className="text-xs font-medium text-stone-800 truncate">{getLoc(sec.title, lang)}</span>
                    <button
                      type="button"
                      onClick={() => update({ customSections: config.customSections.filter((s) => s.id !== sec.id) })}
                      className="text-[11px] text-red-600 font-semibold hover:underline cursor-pointer"
                    >
                      {st.s2Delete}
                    </button>
                  </div>
                ))}

                {hiddenElementsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const cleaned = { ...config.elementStyles };
                      for (const k of Object.keys(cleaned)) {
                        if (cleaned[k].hidden) cleaned[k] = { ...cleaned[k], hidden: false };
                      }
                      update({ elementStyles: cleaned });
                    }}
                    className="w-full rounded-xl border border-amber-300 bg-amber-50 text-amber-900 py-2 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                  >
                    {st.s2RestoreHidden(hiddenElementsCount)}
                  </button>
                )}
              </div>
            </>
          )}

          {/* ─── STEP 3: Pro Color Pickers, Photo Box, VIP Song Library & Fonts ─── */}
          {step === 3 && (
            <>
              <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                <div>
                  <p className="text-xs font-bold text-stone-900">{st.s3ThemeTitle}</p>
                  <p className="text-[10px] text-stone-500">{st.s3ThemeDesc}</p>
                </div>
                <ProColorPicker
                  value={config.theme.primary}
                  onPreview={(hex) =>
                    applyLiveThemeToDom({
                      primary: hex,
                      currentSealColor: config.theme.sealColor,
                    })
                  }
                  onChange={(hex) => applyPrimaryThemeColor(hex)}
                  swatches={THEME_SWATCHES}
                  addLabel={st.edCustomColor}
                />
              </div>

              {config.plan === 'vip' && (
                <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-stone-900">{st.s3SealTitle}</p>
                      <p className="text-[10px] text-stone-500">{st.s3SealDesc}</p>
                    </div>
                    {config.theme.sealColor && (
                      <button
                        type="button"
                        onClick={() => update({ theme: { ...config.theme, sealColor: '' } })}
                        className="shrink-0 rounded-lg bg-stone-100 text-stone-700 px-2 py-1 text-[10px] font-bold hover:bg-stone-200 cursor-pointer"
                      >
                        {st.s3Auto}
                      </button>
                    )}
                  </div>
                  <ProColorPicker
                    value={config.theme.sealColor || '#F2F4F1'}
                    onPreview={(hex) =>
                      applyLiveThemeToDom({
                        sealColor: hex,
                        currentPrimary: config.theme.primary,
                      })
                    }
                    onChange={(hex) => update({ theme: { ...config.theme, sealColor: hex } })}
                    swatches={SEAL_SWATCHES}
                    addLabel={st.edCustomSeal}
                  />
                </div>
              )}

              {/* Clear Dedicated Photo Upload Box */}
              <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">{st.s3PhotoBoxTitle}</p>

                <div
                  onClick={() => photoInputRef.current?.click()}
                  className="group rounded-2xl border-2 border-dashed border-stone-300 hover:border-stone-800 bg-stone-50 hover:bg-stone-100/70 p-3 cursor-pointer transition text-center space-y-2"
                >
                  <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-stone-200 relative">
                    <img src={activeCoverPhoto} alt="" className="w-full h-full object-cover object-bottom" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="rounded-full bg-white text-stone-900 px-3 py-1 text-[11px] font-bold shadow">
                        {st.s3PhotoChooseNew}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-xs font-bold text-stone-900">{st.s3PhotoBoxCta}</span>
                    <span className="text-[10.5px] text-stone-500 leading-snug">{st.s3PhotoBoxSub}</span>
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                </div>

                {config.portraitUrl && (
                  <button
                    type="button"
                    onClick={() => update({ portraitUrl: '', ogImageUrl: '' })}
                    className="w-full rounded-xl border border-red-200 bg-red-50 text-red-700 py-1.5 text-[11px] font-bold hover:bg-red-100 cursor-pointer"
                  >
                    {st.s3ResetPhoto}
                  </button>
                )}
              </div>

              {/* Song Library & Upload (VIP ONLY — Basic Plan has NO song!) */}
              {config.plan === 'vip' ? (
                <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-stone-900">{st.s3SongTitle}</p>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-700 cursor-pointer">
                      <span>{st.s3SongEnabled}</span>
                      <input
                        type="checkbox"
                        className="accent-[#C45116] cursor-pointer"
                        checked={config.music.enabled}
                        onChange={(e) => update({ music: { ...config.music, enabled: e.target.checked } })}
                      />
                    </label>
                  </div>

                  <div className="rounded-xl bg-stone-50 border border-stone-200 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-stone-900 truncate">{config.music.title}</p>
                      <p className="text-[10px] text-stone-500 truncate">{config.music.artist}</p>
                    </div>
                    {config.music.url && (
                      <button
                        type="button"
                        onClick={handleResetDefaultSong}
                        className="shrink-0 text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        {st.s3SongDefault}
                      </button>
                    )}
                  </div>

                  {/* Occasion & Language Filter Pills (All / Arabic & Egyptian / Birthday / Graduation / Sebou / English) */}
                  <div className="flex flex-wrap gap-1">
                    {SONG_CATEGORY_KEYS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSongCategory(cat)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer transition ${
                          songCategory === cat
                            ? 'bg-[#182437] text-[#F8F4EC] shadow-xs'
                            : 'bg-[#F8F4EC] text-[#182437] border border-[#D9C7B0] hover:bg-white'
                        }`}
                      >
                        {st.songCats[cat]}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={(e) => void handleSongSearch(e)} className="flex gap-1.5">
                    <input
                      type="text"
                      className={inputCls}
                      placeholder={st.s3SongSearchPh}
                      value={songQuery}
                      onChange={(e) => setSongQuery(e.target.value)}
                    />
                    <button
                      type="submit"
                      disabled={songLoading}
                      className="shrink-0 rounded-xl bg-[#C45116] text-[#F8F4EC] px-3 py-2 text-xs font-bold hover:brightness-110 disabled:opacity-50 cursor-pointer"
                    >
                      {songLoading ? '...' : st.s3SongSearchBtn}
                    </button>
                  </form>

                  {songError && <p className="text-[10.5px] text-amber-700">{songError}</p>}

                  {songResults.length > 0 && (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                      <p className="text-[10px] font-bold text-stone-500">{st.s3SongLiveHeading}</p>
                      {songResults.map((track) => {
                        const isPicked = config.music.url === track.previewUrl;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => handleSelectSearchedSong(track)}
                            className={`w-full flex items-center gap-2 rounded-xl border p-1.5 text-start cursor-pointer transition ${
                              isPicked
                                ? 'border-emerald-600 bg-emerald-50/70'
                                : 'border-stone-200 bg-white hover:bg-stone-50'
                            }`}
                          >
                            {track.artworkUrl && (
                              <img src={track.artworkUrl} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-stone-900 truncate">{track.trackName}</p>
                              <p className="text-[10px] text-stone-500 truncate">{track.artistName}</p>
                            </div>
                            <span className="shrink-0 rounded-lg bg-stone-900 text-white px-2 py-1 text-[10px] font-bold">
                              {isPicked ? st.s3SongActive : st.s3SongSelect}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {matchedCurated.length > 0 && (
                    <div className="space-y-1 max-h-56 overflow-y-auto pr-0.5 pt-1 border-t border-stone-100">
                      <p className="text-[10px] font-bold text-stone-500">{st.s3SongLibHeading}</p>
                      {matchedCurated.map((song) => {
                        const isBusy = loadingCuratedId === song.id;
                        const isActive =
                          config.music.title.toLowerCase().includes(song.titleEn.toLowerCase()) ||
                          config.music.title.includes(song.titleAr);
                        return (
                          <button
                            key={song.id}
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSelectCuratedSong(song)}
                            className={`w-full flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-start cursor-pointer transition ${
                              isActive
                                ? 'border-emerald-600 bg-emerald-50/70'
                                : 'border-stone-200 bg-white hover:bg-stone-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-stone-900 truncate">
                                {isAr ? `${song.titleAr} · ${song.titleEn}` : `${song.titleEn} · ${song.titleAr}`}
                              </p>
                              <p className="text-[10px] text-stone-500 truncate">
                                {isAr ? `${song.artistAr} (${song.artistEn})` : `${song.artistEn} (${song.artistAr})`}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-lg bg-stone-900 text-white px-2 py-1 text-[10px] font-bold">
                              {isBusy ? '...' : isActive ? st.s3SongActive : st.s3SongPlay}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div
                    onClick={() => audioInputRef.current?.click()}
                    className="rounded-xl border border-dashed border-stone-300 hover:border-stone-700 bg-stone-50 px-3 py-2.5 text-center cursor-pointer transition"
                  >
                    <p className="text-[11px] font-bold text-stone-800">{st.s3SongUploadCta}</p>
                    <input
                      ref={audioInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-stone-900">{st.s3SongTitle}</p>
                  <p className="text-[11px] text-stone-600">{st.s3SongVipOnly}</p>
                  <button
                    type="button"
                    onClick={() => handlePlanSelect('vip')}
                    className="rounded-lg bg-[#C45116] text-[#F8F4EC] px-3 py-1.5 text-[11px] font-bold hover:brightness-110 cursor-pointer"
                  >
                    {st.s2UpgradeVip}
                  </button>
                </div>
              )}

              {/* Page Backgrounds & Cards */}
              <div className="rounded-2xl border border-stone-200 p-3 space-y-3">
                <p className="text-xs font-bold text-stone-900">{st.s3BgTitle}</p>
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-stone-600">{st.s3BgPrimary}</span>
                  <ProColorPicker
                    value={config.theme.bg}
                    onPreview={(hex) => applyLiveThemeToDom({ bg: hex })}
                    onChange={(hex) => update({ theme: { ...config.theme, bg: hex } })}
                    swatches={BG_SWATCHES}
                    addLabel={st.edCustomBg}
                    compact
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-stone-600">{st.s3BgAlt}</span>
                  <ProColorPicker
                    value={config.theme.surfaceAlt}
                    onPreview={(hex) => applyLiveThemeToDom({ surfaceAlt: hex })}
                    onChange={(hex) => update({ theme: { ...config.theme, surfaceAlt: hex } })}
                    swatches={ALT_BG_SWATCHES}
                    addLabel={st.edCustomBg}
                    compact
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-stone-600">{st.s3CardBg}</span>
                  <ProColorPicker
                    value={config.theme.cardBg || '#ffffff'}
                    onPreview={(hex) => applyLiveThemeToDom({ cardBg: hex })}
                    onChange={(hex) => update({ theme: { ...config.theme, cardBg: hex } })}
                    swatches={CARD_SWATCHES}
                    addLabel={st.edCustomColor}
                    compact
                  />
                </div>
              </div>

              {config.plan === 'vip' && (
                <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-stone-900">{st.s3EnvelopeTitle}</p>
                  <div>
                    <label className={labelCls}>
                      {st.s3RevealLine1} ({lang.toUpperCase()})
                    </label>
                    <input
                      className={inputCls}
                      value={getLoc(config.envelopeHeroFormal, lang)}
                      onChange={(e) =>
                        update({ envelopeHeroFormal: { ...config.envelopeHeroFormal, [lang]: e.target.value } })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      {st.s3RevealLine2} ({lang.toUpperCase()})
                    </label>
                    <input
                      className={inputCls}
                      value={getLoc(config.envelopeHeroScript, lang)}
                      onChange={(e) =>
                        update({ envelopeHeroScript: { ...config.envelopeHeroScript, [lang]: e.target.value } })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      {st.s3EnvelopeCta} ({lang.toUpperCase()})
                    </label>
                    <input
                      className={inputCls}
                      value={getLoc(config.envelopeCta, lang)}
                      onChange={(e) => update({ envelopeCta: { ...config.envelopeCta, [lang]: e.target.value } })}
                    />
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-stone-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">{st.s3FontsTitle}</p>
                <div>
                  <label className={labelCls}>{st.s3ArabicFont}</label>
                  <select
                    className={inputCls}
                    value={config.fonts.arabic}
                    onChange={(e) => update({ fonts: { ...config.fonts, arabic: e.target.value } })}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.label} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{st.s3DisplayFont}</label>
                  <select
                    className={inputCls}
                    value={config.fonts.display}
                    onChange={(e) => update({ fonts: { ...config.fonts, display: e.target.value } })}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.label} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* ─── STEP 4: Checkout & Link Gate ─── */}
          {step === 4 && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-950">{st.s4OrderTitle}</p>
                  <span className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-stone-700" dir="ltr">
                    {orderId}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {PRICING_PACKAGES.map((pkg) => {
                    const pkgName = pkg.id === 'basic' ? st.pkgBasicName : st.pkgVipName;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handlePlanSelect(pkg.id)}
                        className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs border cursor-pointer transition ${
                          config.plan === pkg.id
                            ? 'bg-white border-emerald-700 ring-1 ring-emerald-700 font-bold text-stone-900'
                            : 'bg-white/75 border-stone-200 text-stone-700 hover:bg-white'
                        }`}
                      >
                        <span>
                          {pkgName}
                          {pkg.popular ? ` (${st.s4MostPopular})` : ''}
                        </span>
                        <span className="text-emerald-800 font-extrabold">
                          {pkg.priceEgp} {st.s4Currency}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {fwBanner && (
                  <div
                    className={`rounded-xl border px-3 py-2.5 text-[11px] font-semibold space-y-2 ${
                      fwBanner.kind === 'paid'
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                        : fwBanner.kind === 'fail'
                          ? 'bg-red-50 border-red-200 text-red-900'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <p>
                      {fwBanner.kind === 'checking'
                        ? st.coFawaterkChecking
                        : fwBanner.kind === 'paid'
                          ? st.coFawaterkSuccessToast
                          : fwBanner.kind === 'fail'
                            ? st.coFawaterkFailToast
                            : st.coFawaterkPendingToast}
                    </p>
                    {fwBanner.kind === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void verifyFawaterkOrderNow(fwBanner.orderId, 2)}
                        className="rounded-lg bg-[#182437] text-[#F8F4EC] px-3 py-1.5 text-[10.5px] font-bold hover:brightness-110 cursor-pointer"
                      >
                        {st.coFawaterkRecheckBtn}
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('fawaterk')}
                    className="w-full rounded-xl bg-[#C45116] text-[#F8F4EC] px-3.5 py-3 text-xs font-bold hover:brightness-110 shadow-sm cursor-pointer space-y-1 text-start"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>{st.s4PayFawaterk}</span>
                      <span className="shrink-0 text-[11px] opacity-95">
                        {selectedPkg.priceEgp} {st.s4Currency}
                      </span>
                    </div>
                    <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
                      {st.s4AutoUnlockBadge}
                    </span>
                  </button>

                  <p className="text-[10px] font-semibold text-stone-500 pt-1">{st.s4DirectTransferLabel}</p>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCheckoutMethod('instapay')}
                      className="w-full flex items-center justify-center rounded-xl bg-purple-700 text-white px-2.5 py-2 text-[11px] font-bold hover:bg-purple-800 shadow-xs cursor-pointer"
                    >
                      InstaPay
                    </button>

                    <button
                      type="button"
                      onClick={() => setCheckoutMethod('vodafone_cash')}
                      className="w-full flex items-center justify-center rounded-xl bg-red-600 text-white px-2.5 py-2 text-[11px] font-bold hover:bg-red-700 shadow-xs cursor-pointer"
                    >
                      {isAr ? 'فودافون كاش' : 'Vodafone Cash'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-stone-900">
                    {paid ? st.s4LinkTitleUnlocked : st.s4LinkTitleLocked}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {paid ? st.s4UnlockedBadge : st.s4LockedBadge}
                  </span>
                </div>

                {!paid ? (
                  <div className="rounded-xl bg-stone-100 border border-stone-200 px-3 py-2.5 flex items-center justify-between gap-2 text-stone-600">
                    <span className="text-[11px] font-semibold">{st.s4LockedHint}</span>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {publishedUrl && (
                      <div className="rounded-xl bg-[#F8F4EC] border border-[#D9C7B0] px-2.5 py-1.5 text-[10.5px]" dir="ltr">
                        <span className="block text-[9.5px] text-[#5A6475] font-semibold mb-0.5">{st.s4ShortLinkLabel}</span>
                        <code className="block truncate font-mono font-bold text-[#182437]">{publishedUrl}</code>
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => void handleCopyShareLink()}
                      className="w-full rounded-xl bg-[#C45116] text-[#F8F4EC] py-2.5 text-xs font-bold hover:brightness-110 disabled:opacity-60 cursor-pointer shadow-sm"
                    >
                      {publishing ? st.s4Publishing : copied ? st.s4LinkCopied : st.s4CopyLink}
                    </button>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => void handleOpenUnlockedLink()}
                      className="w-full rounded-xl border border-stone-300 bg-white text-stone-800 py-2 text-xs font-bold hover:bg-stone-50 disabled:opacity-60 cursor-pointer"
                    >
                      {st.s4OpenNewTab}
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 overflow-hidden bg-stone-50">
                <div className="aspect-[1200/630] w-full bg-stone-200 overflow-hidden">
                  <img
                    src={config.ogImageUrl || activeCoverPhoto}
                    alt="Link Preview"
                    className="w-full h-full object-cover object-bottom"
                  />
                </div>
                <div className="p-2.5 flex items-center gap-2.5">
                  <img
                    src={dynamicFaviconPreview}
                    alt=""
                    className="w-9 h-9 rounded-xl shrink-0 border border-stone-200 shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-stone-900 truncate">
                      {getLoc(config.groom, lang)}
                      {config.showCoupleAmpersand ? ` & ${getLoc(config.bride, lang)}` : ''} · {getLoc(config.inviteTitle, lang)}
                    </p>
                    <p className="text-[10px] text-stone-500 truncate">
                      {getLoc(config.displayDate, lang)} · {getLoc(config.venueName, lang)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div
          className="p-3 sticky bottom-0 flex items-center justify-between gap-2"
          style={{ backgroundColor: '#F8F4EC', borderTop: '1px solid #D9C7B0' }}
        >
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as StepId)}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
            >
              {st.prevBtn}
            </button>
          ) : (
            <span className="text-[10px]" style={{ color: '#5A6475' }}>
              {st.stepProgress(step, 4)}
            </span>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as StepId)}
              className="flex-1 rounded-xl py-2 text-xs font-bold cursor-pointer hover:brightness-110 transition shadow-xs"
              style={{ backgroundColor: '#C45116', color: '#F8F4EC', border: '1px solid #F28C45' }}
            >
              {st.nextBtn}
            </button>
          ) : (
            <span className="text-[11px] font-bold px-2" style={{ color: '#C45116' }}>
              {st.checkoutLabel}
            </span>
          )}
        </div>
      </aside>

      {checkoutMethod && (
        <Suspense fallback={null}>
          <CheckoutModal
            open
            method={checkoutMethod}
            pkg={selectedPkg}
            orderId={orderId}
            onClose={() => setCheckoutMethod(null)}
            onVerified={() => {
              onPaymentVerified();
              void getOrPublishShareUrl();
            }}
          />
        </Suspense>
      )}
    </>
  );
}
