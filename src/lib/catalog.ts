import type { OccasionId, PlanTier } from '../liveConfig';
import type { StudioLangCode } from '../studioI18n';

export const SELLER_VODAFONE_CASH =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_VODAFONE_CASH || '01099561048';

export const SELLER_SUPPORT_WHATSAPP =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPPORT_WHATSAPP || '201099561048';

export function buildSupportWhatsAppUrl(message: string): string {
  const digits = SELLER_SUPPORT_WHATSAPP.replace(/\D/g, '');
  const normalized = digits.startsWith('01') && digits.length === 11 ? `2${digits}` : digits;
  return `https://api.whatsapp.com/send?phone=${normalized}&text=${encodeURIComponent(message)}`;
}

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
  featured?: boolean;
}

export const TEMPLATE_DEMOS: TemplateDemo[] = [
  {
    id: 'royal-olive-wedding',
    category: 'couples',
    featured: true,
    names: {
      ar: 'دعوة زفاف زيتوني',
      en: 'Olive Wedding Invitation',
      fr: 'Invitation Mariage Olive',
      de: 'Oliv Hochzeitseinladung',
      es: 'Invitación Boda Oliva',
      tr: 'Zeytin Düğün Davetiyesi',
      it: 'Invito Matrimonio Oliva',
    },
    badges: {
      ar: 'الأكثر اختيارًا',
      en: 'Most Chosen',
      fr: 'Plus Choisi',
      de: 'Meistgewählt',
      es: 'Más Elegido',
      tr: 'En Çok Seçilen',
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
      ar: 'دعوة خطوبة عنابي',
      en: 'Burgundy Engagement Invitation',
      fr: 'Invitation Fiançailles Bordeaux',
      de: 'Burgund Verlobungseinladung',
      es: 'Invitación Compromiso Borgoña',
      tr: 'Bordo Nişan Davetiyesi',
      it: 'Invito Fidanzamento Borgogna',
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
      ar: 'دعوة كتب كتاب ذهبي',
      en: 'Gold Marriage Contract Invitation',
      fr: 'Invitation Mariage Civil Or',
      de: 'Gold Trauungseinladung',
      es: 'Invitación Boda Civil Oro',
      tr: 'Altın Nikah Davetiyesi',
      it: 'Invito Cerimonia Oro',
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
      ar: 'دعوة تخرج كحلي',
      en: 'Navy Graduation Invitation',
      fr: 'Invitation Diplôme Bleu Marine',
      de: 'Marineblau Abschlusseinladung',
      es: 'Invitación Graduación Azul Marino',
      tr: 'Lacivert Mezuniyet Davetiyesi',
      it: 'Invito Laurea Blu Navy',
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
      ar: 'دعوة عيد ميلاد برتقالي',
      en: 'Terracotta Birthday Invitation',
      fr: 'Invitation Anniversaire Terracotta',
      de: 'Terrakotta Geburtstagseinladung',
      es: 'Invitación Cumpleaños Terracota',
      tr: 'Turuncu Doğum Günü Davetiyesi',
      it: 'Invito Compleanno Terracotta',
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
    primary: '#A3481E',
    bg: '#fffdf9',
    surfaceAlt: '#faf4ec',
  },
  {
    id: 'soft-sage-baby-sebou',
    category: 'events',
    names: {
      ar: 'دعوة سبوع أخضر',
      en: 'Sage Baby Celebration Invitation',
      fr: 'Invitation Naissance Vert Sauge',
      de: 'Salbeigrün Babyparty-Einladung',
      es: 'Invitación Bebé Verde Salvia',
      tr: 'Yeşil Bebek Davetiyesi',
      it: 'Invito Nascita Verde Salvia',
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
      ar: 'دعوة مناسبة خاصة بنفسجي',
      en: 'Plum Special Event Invitation',
      fr: 'Invitation Événement Prune',
      de: 'Pflaume Event-Einladung',
      es: 'Invitación Evento Ciruela',
      tr: 'Mor Özel Davetiye',
      it: 'Invito Evento Prugna',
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
