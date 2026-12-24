import { useState } from 'react';
import { derivePaletteFromHex } from '../lib/colorTheme';
import { getOrCreateOrderId, type PaymentMethodId } from '../lib/paymentGate';
import {
  buildOccasionPatch,
  getOccasionCoverImage,
  useLiveConfig,
  type OccasionId,
  type PlanTier,
} from '../liveConfig';
import { useStudioLang, type StudioLangCode } from '../studioI18n';
import { CheckoutModal } from './CheckoutModal';

export const SELLER_VODAFONE_CASH =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_VODAFONE_CASH || '01099561048';

export const SELLER_INSTAPAY =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_INSTAPAY_HANDLE || 'a11med.0sama@instapay';

export const SELLER_INSTAPAY_LINK =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_INSTAPAY_LINK ||
  'https://ipn.eg/S/a11med.0sama/instapay/6EW3q8';

export function getVodafoneCashUssd(amountEgp: number): string {
  return `tel:*9*7*${SELLER_VODAFONE_CASH}*${amountEgp}%23`;
}

export interface TemplateDemo {
  id: string;
  category: 'couples' | 'events';
  names: Record<StudioLangCode, string>;
  badges: Record<StudioLangCode, string>;
  occasion: OccasionId;
  primary: string;
  bg: string;
  surfaceAlt: string;
}

export const TEMPLATE_DEMOS: TemplateDemo[] = [
  {
    id: 'royal-olive-wedding',
    category: 'couples',
    names: {
      ar: 'زفاف ملكي زيتوني',
      en: 'Royal Olive Wedding',
      fr: 'Mariage Royal Olive',
      de: 'Königliche Oliv-Hochzeit',
      es: 'Boda Oliva Real',
      tr: 'Kraliyet Zeytin Düğünü',
      it: 'Matrimonio Reale Oliva',
    },
    badges: {
      ar: 'الأكثر مبيعًا',
      en: 'Best Seller',
      fr: 'Best-Seller',
      de: 'Bestseller',
      es: 'Más Vendido',
      tr: 'Çok Satan',
      it: 'Più Scelto',
    },
    occasion: 'wedding',
    primary: '#2D3A2E',
    bg: '#ffffff',
    surfaceAlt: '#f8faf7',
  },
  {
    id: 'velvet-burgundy-engagement',
    category: 'couples',
    names: {
      ar: 'خطوبة نبيتي مخملي',
      en: 'Velvet Burgundy Engagement',
      fr: 'Fiançailles Bordeaux Velours',
      de: 'Samt-Burgund Verlobung',
      es: 'Compromiso Burdeos Terciopelo',
      tr: 'Kadife Bordo Nişan',
      it: 'Fidanzamento Borgogna Velluto',
    },
    badges: {
      ar: 'خطوبة',
      en: 'Engagement',
      fr: 'Fiançailles',
      de: 'Verlobung',
      es: 'Compromiso',
      tr: 'Nişan',
      it: 'Fidanzamento',
    },
    occasion: 'engagement',
    primary: '#6B1D2F',
    bg: '#fffdfc',
    surfaceAlt: '#faf3f4',
  },
  {
    id: 'champagne-marriage-contract',
    category: 'couples',
    names: {
      ar: 'عقد قران ذهبي شامبين',
      en: 'Champagne Marriage Ceremony',
      fr: 'Cérémonie Champagne Doré',
      de: 'Champagner-Trauung',
      es: 'Ceremonia Champán Dorado',
      tr: 'Şampanya Altın Nikah',
      it: 'Cerimonia Champagne Oro',
    },
    badges: {
      ar: 'كتب كتاب',
      en: 'Marriage Contract',
      fr: 'Cérémonie',
      de: 'Trauung',
      es: 'Ceremonia',
      tr: 'Nikah',
      it: 'Cerimonia',
    },
    occasion: 'katb_ketab',
    primary: '#7A5C38',
    bg: '#ffffff',
    surfaceAlt: '#faf7f2',
  },
  {
    id: 'midnight-navy-gala',
    category: 'events',
    names: {
      ar: 'حفل تخرج كحلي ملكي',
      en: 'Midnight Navy Graduation',
      fr: 'Remise Diplôme Bleu Nuit',
      de: 'Mitternachtsblau Abschluss',
      es: 'Graduación Azul Medianoche',
      tr: 'Gece Mavisi Mezuniyet',
      it: 'Laurea Blu Notte',
    },
    badges: {
      ar: 'تخرج',
      en: 'Graduation',
      fr: 'Diplôme',
      de: 'Abschluss',
      es: 'Graduación',
      tr: 'Mezuniyet',
      it: 'Laurea',
    },
    occasion: 'graduation',
    primary: '#182437',
    bg: '#ffffff',
    surfaceAlt: '#f3f6fa',
  },
  {
    id: 'golden-terracotta-birthday',
    category: 'events',
    names: {
      ar: 'عيد ميلاد ذهبي دافئ',
      en: 'Golden Terrace Birthday',
      fr: 'Anniversaire Doré',
      de: 'Goldener Geburtstag',
      es: 'Cumpleaños Dorado',
      tr: 'Altın Doğum Günü',
      it: 'Compleanno Dorato',
    },
    badges: {
      ar: 'عيد ميلاد',
      en: 'Birthday',
      fr: 'Anniversaire',
      de: 'Geburtstag',
      es: 'Cumpleaños',
      tr: 'Doğum Günü',
      it: 'Compleanno',
    },
    occasion: 'birthday',
    primary: '#C45116',
    bg: '#fffdf9',
    surfaceAlt: '#faf4ec',
  },
  {
    id: 'soft-sage-baby-sebou',
    category: 'events',
    names: {
      ar: 'سبوع واستقبال مولود',
      en: 'Soft Sage Baby Celebration',
      fr: 'Naissance Sauge Douce',
      de: 'Sanfte Babyparty',
      es: 'Celebración de Bebé',
      tr: 'Bebek Kutlaması',
      it: 'Festa di Nascita',
    },
    badges: {
      ar: 'سبوع',
      en: 'Baby / Sebou',
      fr: 'Naissance',
      de: 'Baby',
      es: 'Bebé',
      tr: 'Bebek',
      it: 'Nascita',
    },
    occasion: 'baby_shower',
    primary: '#4A6352',
    bg: '#ffffff',
    surfaceAlt: '#f4f8f5',
  },
  {
    id: 'royal-plum-special-event',
    category: 'events',
    names: {
      ar: 'أمسية خاصة ملكية',
      en: 'Royal Gala Evening',
      fr: 'Soirée de Gala Royale',
      de: 'Königlicher Gala-Abend',
      es: 'Noche de Gala Real',
      tr: 'Kraliyet Gala Gecesi',
      it: 'Serata di Gala Reale',
    },
    badges: {
      ar: 'مناسبة خاصة',
      en: 'Special Event',
      fr: 'Événement',
      de: 'Event',
      es: 'Especial',
      tr: 'Özel',
      it: 'Speciale',
    },
    occasion: 'custom',
    primary: '#4A2C5A',
    bg: '#ffffff',
    surfaceAlt: '#f8f4fa',
  },
];

export interface PricingPackage {
  id: PlanTier;
  priceEgp: number;
  popular?: boolean;
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'basic',
    priceEgp: 499,
  },
  {
    id: 'vip',
    priceEgp: 899,
    popular: true,
  },
];

export function StorefrontModal({
  open,
  onClose,
  onApplyTemplate,
  onPaymentVerified,
}: {
  open: boolean;
  onClose: () => void;
  onApplyTemplate: (plan: PlanTier) => void;
  onPaymentVerified?: () => void;
}) {
  const { config, setConfig } = useLiveConfig();
  const { st, studioDir, studioLang } = useStudioLang();
  const [selectedPkg, setSelectedPkg] = useState<PlanTier>(config.plan);
  const [checkoutMethod, setCheckoutMethod] = useState<PaymentMethodId | null>(null);
  const orderId = getOrCreateOrderId();

  if (!open) return null;

  const activePkg = PRICING_PACKAGES.find((p) => p.id === selectedPkg) || PRICING_PACKAGES[1];

  const loadTemplate = (tpl: TemplateDemo) => {
    const occPatch = buildOccasionPatch(tpl.occasion);
    const derived = derivePaletteFromHex(tpl.primary);
    setConfig((prev) => ({
      ...prev,
      ...occPatch,
      plan: selectedPkg,
      theme: {
        ...derived,
        bg: tpl.bg,
        surfaceAlt: tpl.surfaceAlt,
        sealColor: '',
      },
      elementStyles: {},
    }));
    onClose();
    onApplyTemplate(selectedPkg);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        dir={studioDir}
        onClick={onClose}
      >
        <div
          className={`w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-stone-200 p-5 sm:p-7 font-sans ${
            studioDir === 'rtl' ? 'text-right' : 'text-left'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900">{st.startStep1Title}</h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">{st.startStep1Sub}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-3 py-1.5 text-sm font-bold text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              ×
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TEMPLATE_DEMOS.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-stone-200 overflow-hidden bg-stone-50 flex flex-col justify-between"
              >
                <div
                  className="relative p-4 text-white text-center overflow-hidden min-h-[124px] flex flex-col items-center justify-center"
                  style={{ backgroundColor: tpl.primary }}
                >
                  <img
                    src={getOccasionCoverImage(tpl.occasion)}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover object-bottom opacity-35 pointer-events-none"
                  />
                  <div className="relative z-10">
                    <span className="inline-block rounded-full bg-white/15 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold mb-2">
                      {tpl.badges[studioLang]}
                    </span>
                    <p className="text-sm font-bold">{tpl.names[studioLang]}</p>
                  </div>
                </div>
                <div className="p-2.5 bg-white">
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl)}
                    className="w-full rounded-xl bg-[#C45116] text-[#F8F4EC] py-2 text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    {st.startCtaPrefix}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRICING_PACKAGES.map((pkg) => {
              const isSelected = selectedPkg === pkg.id;
              const pkgName = pkg.id === 'basic' ? st.pkgBasicName : st.pkgVipName;
              const feats = pkg.id === 'basic' ? st.pkgBasicFeatures : st.pkgVipFeatures;
              return (
                <div
                  key={pkg.id}
                  onClick={() => {
                    setSelectedPkg(pkg.id);
                    setConfig((prev) => ({ ...prev, plan: pkg.id }));
                  }}
                  className={`rounded-2xl p-5 border-2 cursor-pointer transition relative ${
                    isSelected
                      ? 'border-stone-900 bg-stone-50 shadow-md'
                      : 'border-stone-200 bg-white hover:border-stone-400'
                  }`}
                >
                  {pkg.popular && (
                    <span className="absolute -top-2.5 left-4 rounded-full bg-emerald-700 text-white px-3 py-0.5 text-[10px] font-bold">
                      {st.s4MostPopular}
                    </span>
                  )}
                  <div className="flex items-baseline justify-between mb-2">
                    <h4 className="text-base font-bold text-stone-900">{pkgName}</h4>
                    <div>
                      <span className="text-2xl font-extrabold text-stone-900">{pkg.priceEgp}</span>
                      <span className="text-xs font-semibold text-stone-600 mx-1">{st.s4Currency}</span>
                    </div>
                  </div>
                  <ul className="space-y-1.5 mt-3 text-xs text-stone-700">
                    {feats.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-700 font-bold">✓</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 sm:p-5 space-y-3">
            <button
              type="button"
              onClick={() => setCheckoutMethod('fawaterk')}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#C45116] text-[#F8F4EC] px-4 py-3 text-xs font-bold hover:brightness-110 shadow-sm cursor-pointer"
            >
              <span>{st.s4PayFawaterk}</span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px]">{st.s4AutoUnlockBadge}</span>
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCheckoutMethod('instapay')}
                className="w-full flex items-center justify-center rounded-xl bg-purple-700 text-white px-4 py-2.5 text-xs font-bold hover:bg-purple-800 shadow-sm cursor-pointer"
              >
                {st.s4PayInstapay}
              </button>
              <button
                type="button"
                onClick={() => setCheckoutMethod('vodafone_cash')}
                className="w-full flex items-center justify-center rounded-xl bg-red-600 text-white px-4 py-2.5 text-xs font-bold hover:bg-red-700 shadow-sm cursor-pointer"
              >
                {st.s4PayVf}
              </button>
            </div>
          </div>
        </div>
      </div>

      {checkoutMethod && (
        <CheckoutModal
          open
          method={checkoutMethod}
          pkg={activePkg}
          orderId={orderId}
          onClose={() => setCheckoutMethod(null)}
          onVerified={() => {
            onPaymentVerified?.();
            onClose();
          }}
        />
      )}
    </>
  );
}
