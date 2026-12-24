import { useMemo, useRef, useState } from 'react';
import { useLang } from '../i18n';
import { derivePaletteFromHex } from '../lib/colorTheme';
import { applyLiveThemeToDom } from '../lib/liveDomTheme';
import {
  applyCalendarPickerSync,
  applyClockPickerSync,
  extractClockFromIso,
} from '../lib/dateSync';
import { EditorialCalendarPicker, EditorialTimePicker } from './DateTimePickers';
import { applyPlanTransition } from '../lib/planTransition';
import {
  fetchPreviewForCuratedSong,
  matchCuratedSongs,
  searchBilingualSongs,
  type CuratedSong,
  type SongCategory,
  type SongResultItem,
} from '../lib/songLibrary';
import {
  AVAILABLE_LANGUAGES,
  buildOccasionPatch,
  COUNTRY_CODES,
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
import { PRICING_PACKAGES } from '../lib/catalog';
import {
  LockedFeatureCard,
  NasjButton,
  SlidingPillGroup,
} from './ui/NasjPrimitives';
import { CrownIcon } from './VipUpgradePopover';

const THEME_SWATCHES = [
  { hex: '#182437', label: 'NASJ Navy / كحلي نَسج' },
  { hex: '#2D3A2E', label: 'Serene Olive / زيتوني هادئ' },
  { hex: '#C45116', label: 'NASJ Orange / برتقالي نَسج' },
  { hex: '#6B1D2F', label: 'Velvet Burgundy / مخملي دافئ' },
  { hex: '#7A5C38', label: 'Champagne Gold / ذهبي هادئ' },
  { hex: '#4A2C5A', label: 'Editorial Plum / بنفسجي راقٍ' },
];

const SEAL_SWATCHES = [
  { hex: '#F2F4F1', label: 'Ivory Pearl' },
  { hex: '#E8D5B0', label: 'Champagne Gold' },
  { hex: '#E5C6C8', label: 'Blush Rose' },
  { hex: '#D8DDE6', label: 'Silver Mist' },
  { hex: '#6B1D2F', label: 'Burgundy Wax' },
  { hex: '#2D3A2E', label: 'Olive Wax' },
  { hex: '#182437', label: 'Navy Wax' },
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

type StudioStep = 'details' | 'design';
type DetailsSubTab = 'texts' | 'event' | 'extras';
type DesignSubTab = 'style' | 'photos' | 'music';

/**
 * Calm 2-Step Customization Sidebar (1. Event Details -> 2. Design).
 * Stage 3 (Order Review & Payment) now lives in its own dedicated full page (`OrderReviewPage`).
 */
export function CustomizerPanel({
  onPreviewMusic,
  onBackToStart,
  onPlanChange,
  onGoToReview,
  onCloseMobile,
}: {
  onPreviewMusic: (url: string) => void;
  onBackToStart: () => void;
  onPlanChange: (plan: PlanTier) => void;
  onGoToReview: () => void;
  onCloseMobile?: () => void;
}) {
  const { config, setConfig, draftSavedAt, resetDraft, setPhotoModalOpen } = useLiveConfig();
  const { lang, switchLang } = useLang();
  const { studioLang, setStudioLang, studioDir, st } = useStudioLang();
  const isAr = studioLang === 'ar';

  const photoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<StudioStep>('details');
  const [detailsTab, setDetailsTab] = useState<DetailsSubTab>('texts');
  const [designTab, setDesignTab] = useState<DesignSubTab>('style');
  const [openSidebarPicker, setOpenSidebarPicker] = useState<'none' | 'date' | 'time'>('none');
  const [addLangCode, setAddLangCode] = useState('fr');

  // Song Library + Cross-Language Search
  const [songQuery, setSongQuery] = useState('');
  const [songCategory, setSongCategory] = useState<SongCategory>('all');
  const [songLoading, setSongLoading] = useState(false);
  const [songResults, setSongResults] = useState<SongResultItem[]>([]);
  const [songError, setSongError] = useState('');
  const [loadingCuratedId, setLoadingCuratedId] = useState<string | null>(null);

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

  const handlePlanSelect = (targetPlan: PlanTier) => {
    setConfig((prev) => applyPlanTransition(prev, targetPlan));
    onPlanChange(targetPlan);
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

  const hiddenElementsCount = Object.values(config.elementStyles).filter((s) => s.hidden).length;
  const availableToAdd = AVAILABLE_LANGUAGES.filter((l) => !config.languages.some((a) => a.code === l.code));
  const selectedPkg = PRICING_PACKAGES.find((p) => p.id === config.plan) || PRICING_PACKAGES[1];
  const selectedPkgName = config.plan === 'basic' ? st.pkgBasicName : st.pkgVipName;
  const activeCoverPhoto = config.portraitUrl || getOccasionCoverImage(config.occasion);

  const inputCls =
    'w-full rounded-xl border border-[#D9C7B0] bg-white px-3 py-2 text-xs text-[#182437] focus:outline-none focus:ring-2 focus:ring-[#C45116]/25 focus:border-[#C45116]';
  const labelCls = 'block text-[11px] font-semibold text-[#455064] mb-1';
  const cardCls = 'rounded-2xl bg-white border border-[#E2D8CA] p-3.5 space-y-3';

  return (
    <aside
      data-tour-step="sidebar"
      className="h-full overflow-y-auto flex flex-col font-sans"
      style={{ backgroundColor: '#FFFDF9', borderRight: '1px solid #DFD3C3' }}
      dir={studioDir}
    >
      {/* Elevated Sticky Studio Header (z-30 so scrolled content ALWAYS passes cleanly underneath) */}
      <div
        className="p-3.5 sticky top-0 z-30 space-y-2.5"
        style={{ backgroundColor: '#F8F4EC', borderBottom: '1px solid #DFD3C3' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <BrandLogo size="sm" tone="dark" onClick={onBackToStart} title={st.homeBtnLabel} />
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
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none"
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
                className="nasj-pressable lg:hidden w-7 h-7 rounded-full text-xs font-bold cursor-pointer flex items-center justify-center"
                style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Gliding Orange Sliding Pill: 1. Event Details <-> 2. Design */}
        <SlidingPillGroup<StudioStep>
          fullWidth
          value={step}
          onChange={setStep}
          items={[
            { id: 'details', label: st.studioPhases[0] },
            { id: 'design', label: st.studioPhases[1] },
          ]}
        />

        <div className="flex items-center justify-between gap-2">
          {draftSavedAt ? (
            <span className="text-[10px] font-medium text-[#4A6352]">{st.autoSavedLabel}</span>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={resetDraft}
            className="text-[10.5px] font-semibold text-[#5A6475] hover:text-[#C45116] underline cursor-pointer transition"
          >
            {st.resetTemplateBtn}
          </button>
        </div>
      </div>

      {/* ─── STEP 1: بيانات الدعوة (Event Details) ─── */}
      {step === 'details' && (
        <div key="step-details" className="p-4 space-y-4 flex-1 nasj-step-enter">
          <div className="rounded-2xl bg-[#F8F4EC] border border-[#DFD3C3] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-bold text-[#182437] truncate">
              <bdi>{selectedPkgName}</bdi> — <span className="text-[#182437]">{selectedPkg.priceEgp}{' '}<span className="text-[#168E4E]">{st.s4Currency}</span></span>
            </p>
            {config.plan === 'basic' ? (
              <NasjButton variant="orange" size="sm" onClick={() => handlePlanSelect('vip')}>
                {st.s2UpgradeVip}
              </NasjButton>
            ) : (
              <span className="rounded-full bg-[#C45116]/12 text-[#C45116] px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                VIP ✓
              </span>
            )}
          </div>

          <SlidingPillGroup<DetailsSubTab>
            fullWidth
            value={detailsTab}
            onChange={setDetailsTab}
            items={[
              { id: 'texts', label: st.custGroups.texts },
              { id: 'event', label: st.custGroups.event },
              { id: 'extras', label: st.custGroups.extras },
            ]}
          />

          <div key={detailsTab} className="space-y-3.5 nasj-step-enter">
            {detailsTab === 'texts' && (
              <>
                <div className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#182437]">{st.s1NamesTitle}</p>
                    <label className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#5A6475] cursor-pointer">
                      <span>(&amp;)</span>
                      <input
                        type="checkbox"
                        className="accent-[#C45116] cursor-pointer"
                        checked={config.showCoupleAmpersand}
                        onChange={(e) => update({ showCoupleAmpersand: e.target.checked })}
                      />
                    </label>
                  </div>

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

                  {config.plan === 'vip' && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6DCD0]">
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
                  )}
                </div>

                {config.plan === 'vip' ? (
                  <div className={cardCls}>
                    <p className="text-xs font-bold text-[#182437]">{st.s3EnvelopeTitle}</p>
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
                ) : (
                  <LockedFeatureCard
                    compact
                    title={st.lockedEnvelopeTitle}
                    description={st.lockedEnvelopeDesc}
                    planBadge={st.lockedVipBadge}
                    upgradeLabel={st.lockedUpgradeBtn}
                    preserveHint={st.lockedPreserveHint}
                    onUpgrade={() => handlePlanSelect('vip')}
                  />
                )}
              </>
            )}

            {detailsTab === 'event' && (
              <>
                <div className={cardCls}>
                  <p className="text-xs font-bold text-[#182437]">{st.s1OccasionTitle}</p>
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
                  <p className="text-[10.5px] text-[#5A6475]">{st.s1OccasionHint}</p>
                </div>

                <div className={cardCls}>
                  <p className="text-xs font-bold text-[#182437]">{st.s2DateVenueTitle}</p>
                  <div className="space-y-2">
                    <label className={labelCls}>{st.s2EventDateLabel}</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenSidebarPicker((p) => (p === 'date' ? 'none' : 'date'))}
                        aria-expanded={openSidebarPicker === 'date'}
                        className="nasj-pressable flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition cursor-pointer"
                        style={
                          openSidebarPicker === 'date'
                            ? { backgroundColor: '#C45116', color: '#F8F4EC', borderColor: '#C45116' }
                            : { backgroundColor: '#F8F4EC', color: '#182437', borderColor: '#D9C7B0' }
                        }
                      >
                        <span className="truncate">{getLoc(config.displayDate, lang)}</span>
                        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenSidebarPicker((p) => (p === 'time' ? 'none' : 'time'))}
                        aria-expanded={openSidebarPicker === 'time'}
                        className="nasj-pressable flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition cursor-pointer"
                        style={
                          openSidebarPicker === 'time'
                            ? { backgroundColor: '#C45116', color: '#F8F4EC', borderColor: '#C45116' }
                            : { backgroundColor: '#F8F4EC', color: '#182437', borderColor: '#D9C7B0' }
                        }
                      >
                        <span className="truncate">{getLoc(config.displayTime, lang)}</span>
                        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7v5l3 2" />
                        </svg>
                      </button>
                    </div>

                    {openSidebarPicker === 'date' && (
                      <div className="nasj-step-enter">
                        <EditorialCalendarPicker
                          value={config.calendar}
                          onChange={(nextDate) => setConfig((prev) => applyCalendarPickerSync(prev, nextDate))}
                        />
                      </div>
                    )}

                    {openSidebarPicker === 'time' && (
                      <div className="nasj-step-enter">
                        <EditorialTimePicker
                          value={extractClockFromIso(config.eventDateISO)}
                          onChange={(nextClock) => setConfig((prev) => applyClockPickerSync(prev, nextClock))}
                        />
                      </div>
                    )}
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

                <div className={cardCls}>
                  <p className="text-xs font-bold text-[#182437]">{st.s2SectionsTitle}</p>
                  <div className="space-y-1.5">
                    {(Object.keys(st.s2SectionLabels) as Array<keyof SectionVisibility>).map((key) => (
                      <label key={key} className="flex items-center justify-between text-xs text-[#2E3A4D] py-0.5 cursor-pointer">
                        <span>{st.s2SectionLabels[key]}</span>
                        <input
                          type="checkbox"
                          className="accent-[#C45116] cursor-pointer"
                          checked={config.sections[key]}
                          onChange={(e) => update({ sections: { ...config.sections, [key]: e.target.checked } })}
                        />
                      </label>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-[#E6DCD0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#182437]">{st.s2CustomSections}</span>
                    <NasjButton variant="primary" size="sm" onClick={handleAddCustomSection}>
                      {st.s2AddSection}
                    </NasjButton>
                  </div>
                  {config.customSections.map((sec) => (
                    <div
                      key={sec.id}
                      className="flex items-center justify-between rounded-xl bg-[#F8F4EC] border border-[#E2D8CA] px-2.5 py-1.5"
                    >
                      <span className="text-xs font-medium text-[#182437] truncate">{getLoc(sec.title, lang)}</span>
                      <button
                        type="button"
                        onClick={() => update({ customSections: config.customSections.filter((s) => s.id !== sec.id) })}
                        className="text-[11px] text-red-700 font-semibold hover:underline cursor-pointer"
                      >
                        {st.s2Delete}
                      </button>
                    </div>
                  ))}

                  {hiddenElementsCount > 0 && (
                    <NasjButton
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        const cleaned = { ...config.elementStyles };
                        for (const k of Object.keys(cleaned)) {
                          if (cleaned[k].hidden) cleaned[k] = { ...cleaned[k], hidden: false };
                        }
                        update({ elementStyles: cleaned });
                      }}
                    >
                      {st.s2RestoreHidden(hiddenElementsCount)}
                    </NasjButton>
                  )}
                </div>
              </>
            )}

            {detailsTab === 'extras' && (
              <>
                <div className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#182437]">{st.s1InviteLangsTitle}</span>
                    <span className="text-[10.5px] font-medium text-[#5A6475]">
                      {config.languages.length === 1 ? st.s1SingleLang : st.s1Bilingual}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {config.languages.map((l, idx) => (
                      <div key={l.code} className="flex items-center gap-1.5">
                        <NasjButton
                          variant="primary"
                          size="sm"
                          selected={lang === l.code}
                          onClick={() => switchLang(l.code)}
                          className="px-2.5"
                        >
                          {l.shortLabel}
                        </NasjButton>
                        <select
                          className="flex-1 rounded-xl border border-[#D9C7B0] bg-white px-2.5 py-1.5 text-xs text-[#182437]"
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
                            className="nasj-pressable w-7 h-7 rounded-full bg-[#F8F4EC] text-red-700 border border-[#D9C7B0] text-xs font-bold hover:bg-red-50 cursor-pointer flex items-center justify-center"
                            aria-label="Remove language"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {config.plan === 'vip' && config.languages.length < 2 && availableToAdd.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-2 border-t border-[#E6DCD0]">
                      <select
                        className="flex-1 rounded-xl border border-[#D9C7B0] bg-white px-2.5 py-1.5 text-xs text-[#182437]"
                        value={availableToAdd.some((a) => a.code === addLangCode) ? addLangCode : availableToAdd[0].code}
                        onChange={(e) => setAddLangCode(e.target.value)}
                      >
                        {availableToAdd.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      <NasjButton
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          const target = availableToAdd.some((a) => a.code === addLangCode) ? addLangCode : availableToAdd[0].code;
                          const found = AVAILABLE_LANGUAGES.find((x) => x.code === target);
                          if (found) update({ languages: [...config.languages, found] });
                        }}
                      >
                        {st.s1AddLang}
                      </NasjButton>
                    </div>
                  )}
                </div>

                {config.plan === 'basic' && (
                  <LockedFeatureCard
                    compact
                    title={st.lockedSecondLangTitle}
                    description={st.lockedSecondLangDesc}
                    planBadge={st.lockedVipBadge}
                    upgradeLabel={st.lockedUpgradeBtn}
                    preserveHint={st.lockedPreserveHint}
                    onUpgrade={() => handlePlanSelect('vip')}
                  />
                )}

                {config.plan === 'vip' ? (
                  <div className={cardCls}>
                    <label className="block text-xs font-bold text-[#182437]">{st.s2RsvpTitle}</label>
                    <div className="flex gap-1.5" dir="ltr">
                      <select
                        aria-label="Country code"
                        className="w-[116px] shrink-0 rounded-xl border border-[#D9C7B0] bg-white px-2 py-2 text-xs text-[#182437]"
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
                  <LockedFeatureCard
                    compact
                    title={st.lockedRsvpTitle}
                    description={st.lockedRsvpDesc}
                    planBadge={st.lockedVipBadge}
                    upgradeLabel={st.lockedUpgradeBtn}
                    preserveHint={st.lockedPreserveHint}
                    onUpgrade={() => handlePlanSelect('vip')}
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ─── STEP 2: التصميم (Colors, Fonts, Photos & Music) ─── */}
      {step === 'design' && (
        <div key="step-design" className="p-4 space-y-4 flex-1 nasj-step-enter">
          <SlidingPillGroup<DesignSubTab>
            fullWidth
            value={designTab}
            onChange={setDesignTab}
            items={[
              { id: 'style', label: st.custGroups.style },
              { id: 'photos', label: st.custGroups.photos },
              {
                id: 'music',
                label: isAr ? 'الأغنية' : 'Music',
                icon:
                  config.plan === 'basic' ? (
                    <CrownIcon className="w-3 h-3 text-[#F28C45] shrink-0" />
                  ) : undefined,
              },
            ]}
          />

          <div key={designTab} className="space-y-3.5 nasj-step-enter">
            {designTab === 'style' && (
              <>
                <div className={cardCls}>
                  <div>
                    <p className="text-xs font-bold text-[#182437]">{st.s3ThemeTitle}</p>
                    <p className="text-[10.5px] text-[#5A6475]">{st.s3ThemeDesc}</p>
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

                {config.plan === 'vip' ? (
                  <div className={cardCls}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#182437]">{st.s3SealTitle}</p>
                        <p className="text-[10.5px] text-[#5A6475]">{st.s3SealDesc}</p>
                      </div>
                      {config.theme.sealColor && (
                        <NasjButton
                          variant="secondary"
                          size="sm"
                          onClick={() => update({ theme: { ...config.theme, sealColor: '' } })}
                        >
                          {st.s3Auto}
                        </NasjButton>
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
                ) : (
                  <LockedFeatureCard
                    compact
                    title={st.lockedSealTitle}
                    description={st.lockedSealDesc}
                    planBadge={st.lockedVipBadge}
                    upgradeLabel={st.lockedUpgradeBtn}
                    preserveHint={st.lockedPreserveHint}
                    onUpgrade={() => handlePlanSelect('vip')}
                  />
                )}

                <div className={cardCls}>
                  <p className="text-xs font-bold text-[#182437]">{st.s3BgTitle}</p>
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-semibold text-[#5A6475]">{st.s3BgPrimary}</span>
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
                    <span className="block text-[11px] font-semibold text-[#5A6475]">{st.s3BgAlt}</span>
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
                    <span className="block text-[11px] font-semibold text-[#5A6475]">{st.s3CardBg}</span>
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

                <div className={cardCls}>
                  <p className="text-xs font-bold text-[#182437]">{st.s3FontsTitle}</p>
                  <div>
                    <label className={labelCls}>{st.s3ArabicFont}</label>
                    <select
                      className={inputCls}
                      value={config.fonts.arabic}
                      onChange={(e) => update({ fonts: { ...config.fonts, arabic: e.target.value } })}
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.label} value={f.value}>
                          {!f.value && isAr ? 'الخط الافتراضي للقالب' : f.label}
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
                          {!f.value && isAr ? 'الخط الافتراضي للقالب' : f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {designTab === 'photos' && (
              <div className={cardCls}>
                <p className="text-xs font-bold text-[#182437]">{st.s3PhotoBoxTitle}</p>

                <div
                  onClick={() => photoInputRef.current?.click()}
                  className="group rounded-2xl border border-dashed border-[#D9C7B0] hover:border-[#C45116] bg-[#F8F4EC]/75 p-3 cursor-pointer transition text-center space-y-2"
                >
                  <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-stone-200 relative">
                    <img src={activeCoverPhoto} alt="" className="w-full h-full object-cover object-center" />
                    <div className="absolute inset-0 bg-[#182437]/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="rounded-full bg-[#FFFDF9] text-[#182437] px-3 py-1 text-[11px] font-bold">
                        {st.s3PhotoChooseNew}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-xs font-bold text-[#182437]">{st.s3PhotoBoxCta}</span>
                    <span className="text-[10.5px] text-[#5A6475] leading-snug">{st.s3PhotoBoxSub}</span>
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <NasjButton variant="secondary" size="md" fullWidth onClick={() => setPhotoModalOpen(true)}>
                    {st.photoOpenFrameEditor}
                  </NasjButton>

                  {config.portraitUrl && (
                    <button
                      type="button"
                      onClick={() => update({ portraitUrl: '', ogImageUrl: '' })}
                      className="nasj-pressable w-full rounded-full border border-red-200 bg-red-50 text-red-700 py-2 text-[11px] font-bold hover:bg-red-100 cursor-pointer"
                    >
                      {st.s3ResetPhoto}
                    </button>
                  )}
                </div>
              </div>
            )}

            {designTab === 'music' && (
              config.plan === 'vip' ? (
                <div className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#182437]">{st.s3SongTitle}</p>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#455064] cursor-pointer">
                      <span>{st.s3SongEnabled}</span>
                      <input
                        type="checkbox"
                        className="accent-[#C45116] cursor-pointer"
                        checked={config.music.enabled}
                        onChange={(e) => update({ music: { ...config.music, enabled: e.target.checked } })}
                      />
                    </label>
                  </div>

                  <div className="rounded-xl bg-[#F8F4EC] border border-[#DFD3C3] px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#182437] truncate">{config.music.title}</p>
                      <p className="text-[10px] text-[#5A6475] truncate">{config.music.artist}</p>
                    </div>
                    {config.music.url && (
                      <button
                        type="button"
                        onClick={handleResetDefaultSong}
                        className="shrink-0 text-[10px] font-bold text-red-700 hover:underline cursor-pointer"
                      >
                        {st.s3SongDefault}
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SONG_CATEGORY_KEYS.map((cat) => {
                      const active = songCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSongCategory(cat)}
                          className={`nasj-pressable rounded-full px-3 py-1 text-[10.5px] font-semibold cursor-pointer transition ${
                            active ? 'nasj-btn-orange' : 'nasj-btn-navy'
                          }`}
                          style={
                            active
                              ? { backgroundColor: '#C45116', color: '#F8F4EC' }
                              : { backgroundColor: '#182437', color: '#F8F4EC' }
                          }
                        >
                          {st.songCats[cat]}
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={(e) => void handleSongSearch(e)} className="flex gap-1.5">
                    <input
                      type="text"
                      className={inputCls}
                      placeholder={st.s3SongSearchPh}
                      value={songQuery}
                      onChange={(e) => setSongQuery(e.target.value)}
                    />
                    <NasjButton variant="primary" size="sm" type="submit" loading={songLoading}>
                      {st.s3SongSearchBtn}
                    </NasjButton>
                  </form>

                  {songError && <p className="text-[10.5px] text-amber-800">{songError}</p>}

                  {songResults.length > 0 && (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                      <p className="text-[10px] font-bold text-[#5A6475]">{st.s3SongLiveHeading}</p>
                      {songResults.map((track) => {
                        const isPicked = config.music.url === track.previewUrl;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => handleSelectSearchedSong(track)}
                            className={`nasj-pressable w-full flex items-center gap-2 rounded-xl border p-1.5 text-start cursor-pointer transition ${
                              isPicked
                                ? 'border-[#C45116] bg-[#F8F4EC]'
                                : 'border-[#E2D8CA] bg-white hover:bg-[#F8F4EC]/50'
                            }`}
                          >
                            {track.artworkUrl && (
                              <img src={track.artworkUrl} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-[#182437] truncate">{track.trackName}</p>
                              <p className="text-[10px] text-[#5A6475] truncate">{track.artistName}</p>
                            </div>
                            <span
                              className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-[#F8F4EC]"
                              style={{ backgroundColor: isPicked ? '#C45116' : '#182437' }}
                            >
                              {isPicked ? st.s3SongActive : st.s3SongSelect}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {matchedCurated.length > 0 && (
                    <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5 pt-1 border-t border-[#E6DCD0]">
                      <p className="text-[10px] font-bold text-[#5A6475]">{st.s3SongLibHeading}</p>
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
                            className={`nasj-pressable w-full flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-start cursor-pointer transition ${
                              isActive
                                ? 'border-[#C45116] bg-[#F8F4EC]'
                                : 'border-[#E2D8CA] bg-white hover:bg-[#F8F4EC]/50'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-[#182437] truncate">
                                {isAr ? `${song.titleAr} · ${song.titleEn}` : `${song.titleEn} · ${song.titleAr}`}
                              </p>
                              <p className="text-[10px] text-[#5A6475] truncate">
                                {isAr ? `${song.artistAr} (${song.artistEn})` : `${song.artistEn} (${song.artistAr})`}
                              </p>
                            </div>
                            <span
                              className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-[#F8F4EC]"
                              style={{ backgroundColor: isActive ? '#C45116' : '#182437' }}
                            >
                              {isBusy ? '...' : isActive ? st.s3SongActive : st.s3SongPlay}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div
                    onClick={() => audioInputRef.current?.click()}
                    className="rounded-xl border border-dashed border-[#D9C7B0] hover:border-[#C45116] bg-[#F8F4EC]/60 px-3 py-2.5 text-center cursor-pointer transition"
                  >
                    <p className="text-[11px] font-bold text-[#182437]">{st.s3SongUploadCta}</p>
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
                <LockedFeatureCard
                  compact
                  title={st.lockedMusicTitle}
                  description={st.lockedMusicDesc}
                  planBadge={st.lockedVipBadge}
                  upgradeLabel={st.lockedUpgradeBtn}
                  preserveHint={st.lockedPreserveHint}
                  onUpgrade={() => handlePlanSelect('vip')}
                />
              )
            )}
          </div>
        </div>
      )}

      {/* Single Clean Sticky Bottom Action: Proceed to Dedicated Order Review Page */}
      <div
        data-tour-step="review-btn"
        className="p-3 sticky bottom-0 z-30 flex items-center justify-between gap-2"
        style={{ backgroundColor: '#F8F4EC', borderTop: '1px solid #DFD3C3' }}
      >
        <NasjButton
          variant="primary"
          size="md"
          fullWidth
          onClick={() => {
            onCloseMobile?.();
            onGoToReview();
          }}
        >
          {st.reviewProceedPayBtn}
        </NasjButton>
      </div>
    </aside>
  );
}
