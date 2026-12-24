import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { OccasionId } from './liveConfig';
import type { SongCategory } from './lib/songLibrary';

export type StudioLangCode = 'ar' | 'en' | 'fr' | 'de' | 'es' | 'tr' | 'it';

export interface StudioLanguageInfo {
  code: StudioLangCode;
  label: string;
  short: string;
  dir: 'rtl' | 'ltr';
}

export const STUDIO_LANGUAGES: StudioLanguageInfo[] = [
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', short: 'DE', dir: 'ltr' },
  { code: 'es', label: 'Español', short: 'ES', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', short: 'TR', dir: 'ltr' },
  { code: 'it', label: 'Italiano', short: 'IT', dir: 'ltr' },
];

export interface StudioDict {
  brandName: string;
  studioTitle: string;
  studioSubtitle: string;
  siteLangLabel: string;
  homeBtnLabel: string;
  // 6-stage product journey & calm UI redesign labels
  tplPreviewBtn: string;
  tplSelectThisBtn: string;
  tplEditInviteBtn: string;
  tplSelectedBadge: string;
  closePreviewBtn: string;
  planShowDetails: (count: number) => string;
  planHideDetails: string;
  planSelectedLabel: string;
  planSelectLabel: string;
  planBasicSummaryTag: string;
  planVipSummaryTag: string;
  // Studio 3-phase flow & 5 calm customization groups
  studioPhases: [string, string, string];
  custGroups: {
    texts: string;
    event: string;
    style: string;
    photos: string;
    extras: string;
  };
  lockedVipBadge: string;
  lockedUpgradeBtn: string;
  lockedPreserveHint: string;
  vipRevealMessage: string;
  lockedEnvelopeTitle: string;
  lockedEnvelopeDesc: string;
  lockedSealTitle: string;
  lockedSealDesc: string;
  lockedSecondLangTitle: string;
  lockedSecondLangDesc: string;
  lockedMusicTitle: string;
  lockedMusicDesc: string;
  lockedRsvpTitle: string;
  lockedRsvpDesc: string;
  // Pre-payment Review phase & Post-payment Link phase
  reviewTitle: string;
  reviewSubtitle: string;
  reviewTemplateLabel: string;
  reviewPlanLabel: string;
  reviewTotalLabel: string;
  reviewSwitchPlan: string;
  reviewPreviewFullBtn: string;
  reviewProceedPayBtn: string;
  backToEditBtn: string;
  edAdvancedSettings: string;
  tplFilterAllShort: string;
  s4ShareLink: string;
  s4ShareSuccess: string;
  s4PreviewLink: string;
  mobileViewPreview: string;
  mobileViewEdit: string;
  photoOpenFrameEditor: string;
  // Studio Guided Onboarding Coachmark Tour
  guideSteps: Array<{ title: string; desc: string }>;
  guideNextBtn: string;
  guideSkipBtn: string;
  guideStartBtn: string;
  guideOpenBtn: string;
  homePreviewBackBtn: string;
  homePreviewEditBtn: string;
  // Checkout method-specific badges
  coInstaBadge: string;
  coVfBadge: string;
  tabEnvelope: string;
  tabReveal: string;
  tabInside: string;
  undoLabel: string;
  redoLabel: string;
  autoSavedLabel: string;
  resetTemplateBtn: string;
  photoZoomLabel: string;
  photoPosYLabel: string;
  photoPosXLabel: string;
  photoResetFrame: string;
  photoLiveHint: string;
  dressCodeColorLabel: string;
  addColorSwatch: string;
  s4Publishing: string;
  s4ShortLinkLabel: string;
  // Start Screen
  startHeroTitle: string;
  startStep1Title: string;
  startStep1Sub: string;
  startStep2Title: string;
  startStep2Sub: string;
  startCtaPrefix: string;
  startChoosePlanFirstBtn: string;
  startChooseTplFirstBtn: string;
  startNoPlanSelectedLabel: string;
  startNoTplSelectedLabel: string;
  startFooterNote: string;
  // Steps
  steps: [string, string, string, string];
  // Step 1
  s1OccasionTitle: string;
  s1OccasionHint: string;
  s1InviteLangsTitle: string;
  s1SingleLang: string;
  s1Bilingual: string;
  s1AddLang: string;
  s1NamesTitle: string;
  s1FirstName: string;
  s1MainTitle: string;
  s1SecondName: string;
  s1SealLeft: string;
  s1SealRight: string;
  s1SealSingle: string;
  // Step 2
  s2DateVenueTitle: string;
  s2EventDateLabel: string;
  s2VenueName: string;
  s2MapsUrl: string;
  s2RsvpTitle: string;
  s2UpgradeVip: string;
  s2SectionsTitle: string;
  s2SectionLabels: {
    intro: string;
    countdown: string;
    calendar: string;
    schedule: string;
    venue: string;
    guidelines: string;
    gratitude: string;
  };
  s2CustomSections: string;
  s2AddSection: string;
  s2Delete: string;
  s2RestoreHidden: (count: number) => string;
  // Step 3
  s3ThemeTitle: string;
  s3ThemeDesc: string;
  s3SealTitle: string;
  s3SealDesc: string;
  s3Auto: string;
  s3PhotoBoxTitle: string;
  s3PhotoBoxCta: string;
  s3PhotoBoxSub: string;
  s3PhotoChooseNew: string;
  s3ResetPhoto: string;
  s3SongTitle: string;
  s3SongEnabled: string;
  s3SongDefault: string;
  s3SongSearchPh: string;
  s3SongSearchBtn: string;
  s3SongUploadCta: string;
  s3SongLiveHeading: string;
  s3SongLibHeading: string;
  s3SongActive: string;
  s3SongPlay: string;
  s3SongSelect: string;
  s3SongNoResults: string;
  s3SongSearchErr: string;
  s3SongCustomArtist: string;
  songCats: Record<SongCategory, string>;
  s3BgTitle: string;
  s3BgPrimary: string;
  s3BgAlt: string;
  s3CardBg: string;
  s3EnvelopeTitle: string;
  s3RevealLine1: string;
  s3RevealLine2: string;
  s3EnvelopeCta: string;
  s3FontsTitle: string;
  s3ArabicFont: string;
  s3DisplayFont: string;
  // Step 4
  s4OrderTitle: string;
  s4MostPopular: string;
  s4Currency: string;
  s4PayInstapay: string;
  s4PayVf: string;
  s4ReviewPendingTitle: string;
  s4ReviewPendingBody: string;
  s4ReviewRecheckBtn: string;
  s4ReviewChecking: string;
  s4ReviewRejectedTitle: string;
  s4ReviewRejectedBody: string;
  s4ReviewApprovedToast: string;
  s4LinkTitleLocked: string;
  s4LinkTitleUnlocked: string;
  s4LockedBadge: string;
  s4UnlockedBadge: string;
  s4LockedHint: string;
  s4CopyLink: string;
  s4LinkCopied: string;
  // Inline Editor
  edText: string;
  edScopeTheme: string;
  edScopeSingle: string;
  edThemeColor: string;
  edSingleColor: string;
  edBgColor: string;
  edFont: string;
  edReset: string;
  edResetStyle: string;
  edAddItem: string;
  edDelete: string;
  edHide: string;
  edClickHint: string;
  edChooseIcon: string;
  edHarmonyPrompt: string;
  edHarmonyBtn: string;
  edSizePos: string;
  edCustomColor: string;
  edCustomBg: string;
  edCustomSeal: string;
  // Hero, Reveal, Sections inline controls
  changeCoverPill: string;
  revealEditHint: string;
  addScheduleEvent: string;
  addBoxToSection: string;
  addBox: string;
  deleteSection: string;
  // Photo Modal
  photoModalTitle: string;
  photoModalSub: string;
  photoDropCta: string;
  photoDropHint: string;
  photoUsingDefault: string;
  doneBtn: string;
  // Checkout Modal
  coStep1: string;
  coStep2: string;
  coReviewNote: string;
  coInstaTitle: string;
  coVfTitle: string;
  coOpenInsta: (price: number) => string;
  coOpenVf: (price: number) => string;
  coCopy: string;
  coCopied: string;
  coFullName: string;
  coContact: string;
  coTxRef: string;
  coUploadReceipt: string;
  coReceiptUploaded: string;
  coConfirmBtn: (price: number) => string;
  coVerifying: string;
  coErrName: string;
  coErrContact: string;
  coErrRef: string;
  coErrReceipt: string;
  coErrVerify: string;
  // Occasions & Packages
  occasionLabels: Record<OccasionId, string>;
  pkgBasicName: string;
  pkgVipName: string;
  pkgBasicFeatures: string[];
  pkgVipFeatures: string[];
}

const AR: StudioDict = {
  brandName: 'نَسج. NASJ',
  studioTitle: 'نَسج. NASJ',
  studioSubtitle: 'اضغط على أي عنصر في الدعوة وعدّله فورًا',
  siteLangLabel: 'لغة الموقع',
  homeBtnLabel: 'الرئيسية',
  tplPreviewBtn: 'معاينة',
  tplSelectThisBtn: 'اختيار التصميم',
  tplEditInviteBtn: 'تعديل الدعوة',
  tplSelectedBadge: 'مُختار',
  closePreviewBtn: 'إغلاق',
  planShowDetails: (n) => `عرض كل المزايا (${n})`,
  planHideDetails: 'طيّ التفاصيل',
  planSelectedLabel: 'الباقة المختارة ✓',
  planSelectLabel: 'اختر هذه الباقة',
  planBasicSummaryTag: 'دعوة مباشرة · لغة واحدة · بدون ظرف أو أغنية',
  planVipSummaryTag: 'ظرف 3D + ختم شمعي + لغتان + أغنية + RSVP',
  studioPhases: ['١. بيانات الدعوة', '٢. التصميم', '٣. مراجعة الطلب'],
  custGroups: {
    texts: 'النصوص',
    event: 'المناسبة',
    style: 'الألوان والخطوط',
    photos: 'الصور',
    extras: 'المزايا',
  },
  lockedVipBadge: 'باقة VIP',
  lockedUpgradeBtn: 'ترقية لباقة VIP (899 ج.م)',
  lockedPreserveHint: 'تبقى كل تعديلاتك المشتركة محفوظة',
  vipRevealMessage: 'للتمتع بهذه الميزة قم بالترقية للباقة الـ VIP.',
  lockedEnvelopeTitle: 'الظرف التفاعلي ونصوص شاشة الفتح',
  lockedEnvelopeDesc: 'تجربة الظرف ثلاثي الأبعاد بلون الثيم وأنيميشن الفتح ورسالة الترحيب متاحة في باقة VIP.',
  lockedSealTitle: 'تخصيص لون الختم الشمعي',
  lockedSealDesc: 'الختم الشمعي وحروفه متاحان مع الظرف التفاعلي في باقة VIP.',
  lockedSecondLangTitle: 'إضافة لغة ثانية للدعوة',
  lockedSecondLangDesc: 'الباقة الأساسية تتضمن لغة واحدة فقط — الترقية لباقة VIP تتيح لغتين مع زر تبديل للضيوف.',
  lockedMusicTitle: 'أغنية الدعوة والموسيقى الخلفية',
  lockedMusicDesc: 'مكتبة الأغاني المصرية والعربية والإنجليزية ورفع ملفك الصوتي متاحة في باقة VIP.',
  lockedRsvpTitle: 'زر تأكيد الحضور عبر واتساب (RSVP)',
  lockedRsvpDesc: 'استقبال تأكيد حضور الضيوف بالختم الشمعي عبر واتساب متاح في باقة VIP.',
  reviewTitle: 'مراجعة الطلب وإتمام الدفع',
  reviewSubtitle: 'راجع التصميم المختار وبيانات دعوتك والباقة والسعر قبل إتمام الدفع واستلام الرابط.',
  reviewTemplateLabel: 'التصميم المختار',
  reviewPlanLabel: 'الباقة المختارة',
  reviewTotalLabel: 'الإجمالي النهائي',
  reviewSwitchPlan: 'تبديل الباقة',
  reviewPreviewFullBtn: 'معاينة الدعوة كاملة',
  reviewProceedPayBtn: 'مراجعة الطلب والدفع',
  backToEditBtn: 'الرجوع للتعديل',
  edAdvancedSettings: 'إعدادات إضافية (الحجم والموضع)',
  tplFilterAllShort: 'الكل',
  s4ShareLink: 'مشاركة الرابط',
  s4ShareSuccess: 'تم تجهيز المشاركة',
  s4PreviewLink: 'معاينة الرابط',
  mobileViewPreview: 'المعاينة',
  mobileViewEdit: 'التخصيص',
  photoOpenFrameEditor: 'ضبط الإطار والتكبير',
  guideSteps: [
    {
      title: 'شاشات الدعوة',
      desc: 'بدّل بين الظرف وشاشة الفتح ومحتوى الدعوة لتعديل كل جزء على حدة.',
    },
    {
      title: 'تعديل مباشر بالضغط',
      desc: 'اضغط على أي نص أو صورة أو أيقونة داخل الدعوة لتعديلها فورًا.',
    },
    {
      title: 'لوحة التخصيص الكاملة',
      desc: 'من هنا تعدّل الأسماء والموعد والألوان والخطوط والصور والأغنية.',
    },
    {
      title: 'المعاينة والتراجع السريع',
      desc: 'بدّل بين «المعاينة» و«التخصيص» وتراجع عن أي خطوة من الشريط السفلي.',
    },
    {
      title: 'مراجعة الطلب واستلام الرابط',
      desc: 'عند الانتهاء اضغط هنا لمراجعة طلبك والدفع واستلام رابط دعوتك الجاهز.',
    },
  ],
  guideNextBtn: 'التالي',
  guideSkipBtn: 'تخطي',
  guideStartBtn: 'ابدأ التعديل',
  guideOpenBtn: 'خطوات التعديل',
  homePreviewBackBtn: 'الرجوع للقوالب',
  homePreviewEditBtn: 'تعديل هذا القالب',
  coInstaBadge: 'الدفع الفوري عبر InstaPay',
  coVfBadge: 'الدفع عبر محفظة إلكترونية',
  tabEnvelope: 'الظرف',
  tabReveal: 'الفتح',
  tabInside: 'المحتوى',
  undoLabel: 'رجوع عن التعديل (Ctrl+Z)',
  redoLabel: 'إرجاع التعديل (Ctrl+Y)',
  autoSavedLabel: 'محفوظ تلقائيًا ✓',
  resetTemplateBtn: 'إعادة ضبط القالب',
  photoZoomLabel: 'تكبير الصورة',
  photoPosYLabel: 'موضع رأسي (أعلى / أسفل)',
  photoPosXLabel: 'موضع أفقي (يمين / يسار)',
  photoResetFrame: 'إعادة ضبط الإطار',
  photoLiveHint: 'حرّك الصورة ليبقى النص واضحًا في الجزء العلوي بعيدًا عن الوجوه',
  dressCodeColorLabel: 'لون دائرة الملابس',
  addColorSwatch: '+ لون',
  s4Publishing: 'جاري تجهيز رابط دعوتك القصير...',
  s4ShortLinkLabel: 'رابط دعوتك المختصر:',
  startHeroTitle: 'صمّم لحظتك مع نَسج',
  startStep1Title: 'اختر تصميم القالب والمناسبة',
  startStep1Sub: 'كل تفاصيل الدعوة من نصوص وألوان وصور وظرف قابلة للتعديل بعد الاختيار',
  startStep2Title: 'اختر نوع الباقة',
  startStep2Sub: 'الباقة الأساسية لدعوة مباشرة وأنيقة، وباقة VIP لتجربة الظرف التفاعلي والأغنية وتأكيد الحضور',
  startCtaPrefix: 'ابدأ تعديل الدعوة الآن',
  startChoosePlanFirstBtn: 'اختر الباقة للمتابعة',
  startChooseTplFirstBtn: 'اختر التصميم أولاً',
  startNoPlanSelectedLabel: 'لم يتم اختيار الباقة بعد',
  startNoTplSelectedLabel: 'لم يتم اختيار تصميم بعد',
  startFooterNote: 'عدّل وعاين دعوتك مجانًا — وادفع فقط عند جاهزية الرابط',
  steps: ['١. البداية', '٢. البيانات', '٣. التصميم', '٤. الطلب'],
  s1OccasionTitle: 'نوع المناسبة',
  s1OccasionHint: 'عند تغيير المناسبة تتحدّث النصوص والصورة والأغنية تلقائيًا.',
  s1InviteLangsTitle: 'لغة الدعوة',
  s1SingleLang: 'لغة واحدة',
  s1Bilingual: 'لغتان',
  s1AddLang: '+ إضافة لغة',
  s1NamesTitle: 'الأسماء وحروف الختم',
  s1FirstName: 'الاسم الأول',
  s1MainTitle: 'الاسم / العنوان',
  s1SecondName: 'الاسم الثاني',
  s1SealLeft: 'حرف الختم (يسار)',
  s1SealRight: 'حرف الختم (يمين)',
  s1SealSingle: 'حرف الختم الشمعي',
  s2DateVenueTitle: 'الموعد والمكان',
  s2EventDateLabel: 'تاريخ ووقت المناسبة',
  s2VenueName: 'اسم القاعة / المكان',
  s2MapsUrl: 'رابط موقع القاعة (Google Maps)',
  s2RsvpTitle: 'رقم واتساب لتأكيد حضور الضيوف (RSVP)',
  s2UpgradeVip: 'الترقية لباقة VIP',
  s2SectionsTitle: 'إظهار / إلغاء الأقسام',
  s2SectionLabels: {
    intro: 'مقدمة الدعوة والآية الكريمة',
    countdown: 'العد التنازلي',
    calendar: 'التقويم (احفظ التاريخ)',
    schedule: 'برنامج الحفل',
    venue: 'مكان الحفل والخريطة',
    guidelines: 'لحظاتنا معًا (المربعات)',
    gratitude: 'كلمة الشكر',
  },
  s2CustomSections: 'أقسام إضافية مخصصة',
  s2AddSection: '+ إضافة قسم',
  s2Delete: 'حذف',
  s2RestoreHidden: (n) => `استرجاع ${n} عنصر مخفي`,
  s3ThemeTitle: 'لون الثيم والظرف والزخارف',
  s3ThemeDesc: 'تغيير اللون يطبّق لحظيًا على العناوين والظرف والكروت والزخارف',
  s3SealTitle: 'لون الختم الشمعي ونصوص الغلاف',
  s3SealDesc: 'يتناسق تلقائيًا مع الثيم أو اختر لونًا خاصًا للختم',
  s3Auto: 'تلقائي',
  s3PhotoBoxTitle: 'صورة المناسبة (الغلاف وكل الصور)',
  s3PhotoBoxCta: 'اضغط هنا لرفع صورة مناسبتك',
  s3PhotoBoxSub: 'تتحدث تلقائيًا في غلاف الدعوة ومعاينة الرابط — أو اضغط على الصورة نفسها داخل الدعوة',
  s3PhotoChooseNew: 'اختر صورة جديدة',
  s3ResetPhoto: 'استرجاع الصورة الافتراضية',
  s3SongTitle: 'أغنية الدعوة (مصري، عربي وإنجليزي)',
  s3SongEnabled: 'تشغيل',
  s3SongDefault: 'الافتراضية',
  s3SongSearchPh: 'ابحث بالعربي أو الإنجليزي (عمرو دياب، عيد ميلاد، Perfect)...',
  s3SongSearchBtn: 'بحث',
  s3SongUploadCta: 'أو اضغط لرفع أغنية من جهازك (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'نتائج البحث المباشر:',
  s3SongLibHeading: 'مكتبة الأغاني (مصري، عربي & English):',
  s3SongActive: 'مُختارة',
  s3SongPlay: 'تشغيل',
  s3SongSelect: 'اختيار',
  s3SongNoResults: 'لم يتم العثور على نتائج — جرّب اسمًا آخر أو ارفع الأغنية من جهازك.',
  s3SongSearchErr: 'تعذر الاتصال بخدمة البحث — يمكنك الاختيار من المكتبة أو رفع ملف صوتي.',
  s3SongCustomArtist: 'أغنيتك الخاصة',
  songCats: {
    all: 'الكل',
    ar: 'مصري وعربي',
    birthday: 'عيد ميلاد',
    graduation: 'تخرج',
    baby_shower: 'سبوع',
    en: 'English',
  },
  s3BgTitle: 'ألوان الخلفيات والكروت',
  s3BgPrimary: 'الخلفية الأساسية',
  s3BgAlt: 'خلفية الأقسام البديلة',
  s3CardBg: 'لون الكروت والمربعات',
  s3EnvelopeTitle: 'نصوص الظرف وشاشة الفتح',
  s3RevealLine1: 'السطر الأول بعد فتح الظرف',
  s3RevealLine2: 'السطر الثاني المزخرف',
  s3EnvelopeCta: 'عبارة الضغط على الظرف',
  s3FontsTitle: 'الخطوط',
  s3ArabicFont: 'الخط العربي',
  s3DisplayFont: 'خط العناوين',
  s4OrderTitle: 'أتمم الدفع عبر الموقع',
  s4MostPopular: 'الأكثر طلبًا',
  s4Currency: 'ج.م',
  s4PayInstapay: 'أكمل الدفع عبر InstaPay',
  s4PayVf: 'أكمل الدفع عبر محفظة إلكترونية',
  s4ReviewPendingTitle: '⏳ تم استلام الإيصال — جاري مراجعة الدفع',
  s4ReviewPendingBody: 'وصلنا إيصال التحويل بنجاح وجاري مراجعته الآن. فور الموافقة سيُفتح رابط دعوتك تلقائيًا في هذه الصفحة.',
  s4ReviewRecheckBtn: 'تحديث حالة المراجعة الآن',
  s4ReviewChecking: 'جاري التحقق...',
  s4ReviewRejectedTitle: '❌ لم يتم تأكيد إيصال التحويل',
  s4ReviewRejectedBody: 'يرجى التأكد من إتمام التحويل بالمبلغ الصحيح ثم إعادة رفع صورة إيصال واضحة عبر أزرار الدفع بالأعلى.',
  s4ReviewApprovedToast: '✅ تمت الموافقة على الدفع — رابط دعوتك جاهز الآن!',
  s4LinkTitleLocked: 'رابط الدعوة الدائم',
  s4LinkTitleUnlocked: 'تم تأكيد الدفع — رابط دعوتك جاهز ✓',
  s4LockedBadge: 'مقفول',
  s4UnlockedBadge: 'مُفعّل',
  s4LockedHint: 'اضغط على وسيلة الدفع بالأعلى لإرسال الإيصال وتأكيد الطلب وفتح الرابط.',
  s4CopyLink: 'نسخ رابط دعوتك الدائم',
  s4LinkCopied: 'تم نسخ رابط الدعوة',
  edText: 'النص',
  edScopeTheme: 'على الثيم بالكامل',
  edScopeSingle: 'على هذا العنصر فقط',
  edThemeColor: 'لون الثيم بالكامل',
  edSingleColor: 'لون هذا العنصر فقط',
  edBgColor: 'لون الخلفية',
  edFont: 'الخط',
  edReset: 'إعادة ضبط',
  edResetStyle: 'إلغاء التنسيق',
  edAddItem: 'إضافة عنصر',
  edDelete: 'حذف',
  edHide: 'إخفاء',
  edClickHint: 'اضغط للتعديل',
  edChooseIcon: 'اختر الأيقونة المناسبة',
  edHarmonyPrompt: 'اقتراح ألوان ثيم متناسقة مع اختيارك:',
  edHarmonyBtn: 'تطبيق الثيم المتناسق على باقي الدعوة',
  edSizePos: 'الحجم والموضع (أو اسحب العنصر مباشرة)',
  edCustomColor: 'إضافة لون مخصص',
  edCustomBg: 'إضافة لون خلفية مخصص',
  edCustomSeal: 'إضافة لون ختم مخصص',
  changeCoverPill: 'تغيير صورة المناسبة',
  revealEditHint: 'اضغط على أي سطر داخل الكارت لتعديل رسالة الترحيب',
  addScheduleEvent: '+ إضافة فقرة للبرنامج',
  addBoxToSection: '+ إضافة مربع لهذا القسم',
  addBox: '+ إضافة مربع',
  deleteSection: 'حذف القسم',
  photoModalTitle: 'تغيير صورة المناسبة',
  photoModalSub: 'ارفع صورتك الخاصة — تتحدث تلقائيًا في الغلاف وكل صور ومعاينة الدعوة',
  photoDropCta: 'اضغط هنا لاختيار صورة أو اسحبها إلى هذا المربع',
  photoDropHint: 'JPG, PNG أو WEBP — يُفضّل صورة عالية الجودة',
  photoUsingDefault: 'تُستخدم صورة المناسبة الافتراضية',
  doneBtn: 'تم',
  coStep1: '١. إتمام التحويل بالمبلغ المطلوب',
  coStep2: '٢. ارفع إيصال التحويل لإرسال الطلب للمراجعة',
  coReviewNote: 'سيتم مراجعة الإيصال وتأكيد التحويل خلال دقائق — وبمجرد الموافقة سيُفتح رابط دعوتك تلقائيًا هنا.',
  coInstaTitle: 'ادفع للحصول على اللينك الجاهز لدعوتك',
  coVfTitle: 'ادفع للحصول على اللينك الجاهز لدعوتك',
  coOpenInsta: (p) => `فتح رابط InstaPay لتحويل ${p} ج.م`,
  coOpenVf: (p) => `فتح كود التحويل السريع (${p} ج.م)`,
  coCopy: 'نسخ',
  coCopied: 'تم النسخ',
  coFullName: 'الاسم الكامل',
  coContact: 'رقم الموبايل أو الإيميل',
  coTxRef: 'رقم مرجع التحويل (من الإيصال)',
  coUploadReceipt: 'ارفع صورة إيصال التحويل (مطلوب للتأكيد)',
  coReceiptUploaded: '✓ تم إرفاق الإيصال:',
  coConfirmBtn: (p) => `إرسال الإيصال للمراجعة (${p} ج.م)`,
  coVerifying: 'جاري رفع الإيصال وإرسال الطلب للمراجعة...',
  coErrName: 'من فضلك أدخل اسمك الكامل.',
  coErrContact: 'من فضلك أدخل رقم موبايلك أو بريدك الإلكتروني.',
  coErrRef: 'من فضلك أدخل رقم مرجع التحويل الموجود في الإيصال.',
  coErrReceipt: 'من فضلك ارفع صورة إيصال التحويل لإتمام التحقق من الدفع.',
  coErrVerify: 'لم نتمكن من تأكيد العملية. تأكد من صحة البيانات وحاول مجددًا.',
  occasionLabels: {
    wedding: 'زفاف',
    engagement: 'خطوبة',
    katb_ketab: 'كتب كتاب / عقد قران',
    birthday: 'عيد ميلاد',
    graduation: 'حفل تخرج',
    baby_shower: 'سبوع / استقبال مولود',
    custom: 'مناسبة خاصة',
  },
  pkgBasicName: 'الباقة الأساسية',
  pkgVipName: 'باقة VIP',
  pkgBasicFeatures: [
    'الدعوة الإلكترونية بلغة واحدة فقط',
    'تعديل كامل للنصوص والألوان والأيقونات والخطوط والصور والأقسام',
    'العد التنازلي + التقويم + لوكيشن القاعة على الخريطة',
    'رابط الدعوة',
  ],
  pkgVipFeatures: [
    'الظرف التفاعلي ثلاثي الأبعاد بلون الثيم + الختم الشمعي وأنيميشن الفتح',
    'زر تأكيد الحضور بالختم الشمعي عبر واتساب (RSVP)',
    'لغتان من اختيارك + مكتبة أغاني مصري وعربي وإنجليزي أو رفع أغنية',
    'معاينة واتساب وأيقونة مخصصة بصورة وبيانات مناسبتك',
  ],
};

const EN: StudioDict = {
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Click any text or icon to edit live',
  siteLangLabel: 'Site Language',
  homeBtnLabel: 'Home',
  tplPreviewBtn: 'Preview',
  tplSelectThisBtn: 'Select Design',
  tplEditInviteBtn: 'Edit Invitation',
  tplSelectedBadge: 'Selected',
  closePreviewBtn: 'Close',
  planShowDetails: (n) => `Show all features (${n})`,
  planHideDetails: 'Hide details',
  planSelectedLabel: 'Selected Plan ✓',
  planSelectLabel: 'Choose This Plan',
  planBasicSummaryTag: 'Direct invite · 1 language · No envelope or music',
  planVipSummaryTag: '3D envelope + Wax seal + Bilingual + Music + RSVP',
  studioPhases: ['1. Event Details', '2. Design', '3. Review Order'],
  custGroups: {
    texts: 'Texts',
    event: 'Event',
    style: 'Colors & Fonts',
    photos: 'Photos',
    extras: 'Extras',
  },
  lockedVipBadge: 'VIP Plan',
  lockedUpgradeBtn: 'Upgrade to VIP (899 EGP)',
  lockedPreserveHint: 'All shared edits are preserved',
  vipRevealMessage: 'To enjoy this feature, upgrade to the VIP Plan.',
  lockedEnvelopeTitle: '3D Gatefold Envelope & Reveal Texts',
  lockedEnvelopeDesc: 'Theme-matched 3D envelope, opening animation, and reveal card copy unlock in the VIP Plan.',
  lockedSealTitle: 'Wax Seal Color Customization',
  lockedSealDesc: 'The embossed wax seal and custom seal color are part of the VIP envelope experience.',
  lockedSecondLangTitle: 'Second Invitation Language',
  lockedSecondLangDesc: 'Basic Plan includes 1 language only — upgrade to VIP for bilingual invitations with a guest toggle.',
  lockedMusicTitle: 'Invitation Music & Song Library',
  lockedMusicDesc: 'Egyptian, Arabic & English song library plus custom audio upload unlock in the VIP Plan.',
  lockedRsvpTitle: 'WhatsApp RSVP Button',
  lockedRsvpDesc: 'Interactive wax-seal guest RSVP confirmations via WhatsApp unlock in the VIP Plan.',
  reviewTitle: 'Review Order & Checkout',
  reviewSubtitle: 'Review your chosen design, invitation details, package, and total before completing payment.',
  reviewTemplateLabel: 'Selected Design',
  reviewPlanLabel: 'Selected Package',
  reviewTotalLabel: 'Total Price',
  reviewSwitchPlan: 'Switch Plan',
  reviewPreviewFullBtn: 'Preview Full Invitation',
  reviewProceedPayBtn: 'Review Order & Pay',
  backToEditBtn: 'Back to Edit',
  edAdvancedSettings: 'Advanced (Size & Position)',
  tplFilterAllShort: 'All',
  s4ShareLink: 'Share Link',
  s4ShareSuccess: 'Ready to Share',
  s4PreviewLink: 'Preview Link',
  mobileViewPreview: 'Preview',
  mobileViewEdit: 'Customize',
  photoOpenFrameEditor: 'Adjust Frame & Zoom',
  guideSteps: [
    {
      title: 'Invitation Screens',
      desc: 'Switch between Envelope, Reveal, and Inside screens to edit each view.',
    },
    {
      title: 'Direct Click-to-Edit',
      desc: 'Tap any name, text, photo, or icon right on the invitation to edit it live.',
    },
    {
      title: 'Full Customization Panel',
      desc: 'Adjust names, event details, theme colors, fonts, photos, and music here.',
    },
    {
      title: 'Preview & Quick Undo',
      desc: 'Toggle Preview / Customize or undo and redo steps from the bottom bar.',
    },
    {
      title: 'Review & Unlock Link',
      desc: 'When ready, click here to review your order, pay, and receive your ready link.',
    },
  ],
  guideNextBtn: 'Next',
  guideSkipBtn: 'Skip',
  guideStartBtn: 'Start Editing',
  guideOpenBtn: 'Editing Guide',
  homePreviewBackBtn: 'Back to Templates',
  homePreviewEditBtn: 'Edit This Template',
  coInstaBadge: 'Instant Payment via InstaPay',
  coVfBadge: 'Payment via E-Wallet',
  tabEnvelope: 'Envelope',
  tabReveal: 'Reveal',
  tabInside: 'Inside',
  undoLabel: 'Undo (Ctrl+Z)',
  redoLabel: 'Redo (Ctrl+Y)',
  autoSavedLabel: 'Auto-saved ✓',
  resetTemplateBtn: 'Reset Template',
  photoZoomLabel: 'Photo Zoom',
  photoPosYLabel: 'Vertical Position (Up / Down)',
  photoPosXLabel: 'Horizontal Position (Left / Right)',
  photoResetFrame: 'Reset Framing',
  photoLiveHint: 'Adjust framing so faces sit cleanly below the top invitation headline',
  dressCodeColorLabel: 'Dress Code Swatch Color',
  addColorSwatch: '+ Color',
  s4Publishing: 'Generating your short invitation link...',
  s4ShortLinkLabel: 'Your Short Invitation Link:',
  startHeroTitle: 'Craft Your Moment with NASJ',
  startStep1Title: 'Choose Your Invitation Template',
  startStep1Sub: 'You can customize every text, color, envelope, photo, and song right after',
  startStep2Title: 'Choose Your Package',
  startStep2Sub: 'Basic Plan is a direct single-language invitation (no music); VIP adds 3D envelope, music, bilingual & RSVP',
  startCtaPrefix: 'Start Customizing Now',
  startChoosePlanFirstBtn: 'Choose a Plan to Continue',
  startChooseTplFirstBtn: 'Choose a Design First',
  startNoPlanSelectedLabel: 'No package selected yet',
  startNoTplSelectedLabel: 'No design selected yet',
  startFooterNote: 'Customize freely — pay only when unlocking your final link',
  steps: ['1. Setup', '2. Details', '3. Design', '4. Order'],
  s1OccasionTitle: 'Occasion Type',
  s1OccasionHint: 'Switching occasions updates copy, cover photo, and default song automatically.',
  s1InviteLangsTitle: 'Invitation Language',
  s1SingleLang: 'Single language',
  s1Bilingual: 'Bilingual (2)',
  s1AddLang: '+ Add Language',
  s1NamesTitle: 'Names & Monogram',
  s1FirstName: 'First Name',
  s1MainTitle: 'Main Name / Title',
  s1SecondName: 'Second Name',
  s1SealLeft: 'Seal Initial (Left)',
  s1SealRight: 'Seal Initial (Right)',
  s1SealSingle: 'Wax Seal Initial',
  s2DateVenueTitle: 'Date & Venue',
  s2EventDateLabel: 'Event Date & Time',
  s2VenueName: 'Venue Name',
  s2MapsUrl: 'Google Maps URL',
  s2RsvpTitle: 'Guest RSVP WhatsApp Number',
  s2UpgradeVip: 'Upgrade to VIP',
  s2SectionsTitle: 'Show / Hide Sections',
  s2SectionLabels: {
    intro: 'Invitation Intro & Verse',
    countdown: 'Countdown Timer',
    calendar: 'Save The Date Calendar',
    schedule: 'Event Schedule',
    venue: 'Venue & Map',
    guidelines: 'Moments Together (Cards)',
    gratitude: 'Gratitude Message',
  },
  s2CustomSections: 'Custom Sections',
  s2AddSection: '+ Add Section',
  s2Delete: 'Delete',
  s2RestoreHidden: (n) => `Restore ${n} Hidden Element(s)`,
  s3ThemeTitle: 'Theme, Envelope & Accent Color',
  s3ThemeDesc: 'Instantly syncs headings, envelope, cards, and ornaments',
  s3SealTitle: 'Wax Seal & Hero Accent Color',
  s3SealDesc: 'Auto-harmonizes with theme or pick a custom wax shade',
  s3Auto: 'Auto',
  s3PhotoBoxTitle: 'Event Cover Photo (All Previews)',
  s3PhotoBoxCta: 'Click Here to Upload Your Photo',
  s3PhotoBoxSub: 'Updates cover & link preview automatically — or click the photo directly inside the invitation',
  s3PhotoChooseNew: 'Choose New Photo',
  s3ResetPhoto: 'Reset to default photo',
  s3SongTitle: 'Invitation Song (Egyptian, Arabic & English)',
  s3SongEnabled: 'Enabled',
  s3SongDefault: 'Default',
  s3SongSearchPh: 'Search in Arabic or English (Amr Diab, Birthday, Perfect)...',
  s3SongSearchBtn: 'Search',
  s3SongUploadCta: 'Or click to upload your own audio file (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Live Search Results:',
  s3SongLibHeading: 'Curated Song Library (Egyptian, Arabic & English):',
  s3SongActive: 'Active',
  s3SongPlay: 'Play',
  s3SongSelect: 'Select',
  s3SongNoResults: 'No results found — try another query or upload your audio file.',
  s3SongSearchErr: 'Could not reach live search — pick from the library below or upload audio.',
  s3SongCustomArtist: 'Custom Audio',
  songCats: {
    all: 'All',
    ar: 'Arabic & Egyptian',
    birthday: 'Birthday',
    graduation: 'Graduation',
    baby_shower: 'Baby / Sebou',
    en: 'English',
  },
  s3BgTitle: 'Background & Card Colors',
  s3BgPrimary: 'Primary Background',
  s3BgAlt: 'Alternate Section BG',
  s3CardBg: 'Cards Surface Color',
  s3EnvelopeTitle: 'Envelope & Reveal Texts',
  s3RevealLine1: 'Reveal Line 1 (after opening)',
  s3RevealLine2: 'Reveal Line 2 (script)',
  s3EnvelopeCta: 'Tap-to-Open Prompt',
  s3FontsTitle: 'Typography',
  s3ArabicFont: 'Arabic Font',
  s3DisplayFont: 'Display / Heading Font',
  s4OrderTitle: 'Complete Payment On-Site',
  s4MostPopular: 'Most Popular',
  s4Currency: 'EGP',
  s4PayInstapay: 'Complete Payment via InstaPay',
  s4PayVf: 'Complete Payment via E-Wallet',
  s4ReviewPendingTitle: '⏳ Receipt Received — Under Review',
  s4ReviewPendingBody: 'Your transfer receipt was sent for verification. Once approved, your invitation link will unlock automatically right here.',
  s4ReviewRecheckBtn: 'Check Review Status Now',
  s4ReviewChecking: 'Checking...',
  s4ReviewRejectedTitle: '❌ Receipt Could Not Be Verified',
  s4ReviewRejectedBody: 'Please verify your transfer amount and upload a clear receipt screenshot using the payment buttons above.',
  s4ReviewApprovedToast: '✅ Payment Approved — Your Invitation Link is Ready!',
  s4LinkTitleLocked: 'Permanent Invitation Link',
  s4LinkTitleUnlocked: 'Payment Verified — Link Unlocked ✓',
  s4LockedBadge: 'Locked',
  s4UnlockedBadge: 'Unlocked',
  s4LockedHint: 'Select a payment button above to complete checkout on-site and unlock your link.',
  s4CopyLink: 'Copy Your Invitation Link',
  s4LinkCopied: 'Invitation Link Copied',
  edText: 'Text',
  edScopeTheme: 'Full Theme',
  edScopeSingle: 'This Element Only',
  edThemeColor: 'Full Theme Color',
  edSingleColor: 'This Element Only',
  edBgColor: 'Page Background',
  edFont: 'Font',
  edReset: 'Reset',
  edResetStyle: 'Reset style',
  edAddItem: 'Add Item',
  edDelete: 'Delete',
  edHide: 'Hide',
  edClickHint: 'Click to edit',
  edChooseIcon: 'Choose an Icon',
  edHarmonyPrompt: 'Suggested matching theme for your color:',
  edHarmonyBtn: 'Apply Matching Theme to Rest of Invitation',
  edSizePos: 'Size & Position (or drag element)',
  edCustomColor: 'Add custom color',
  edCustomBg: 'Add custom background',
  edCustomSeal: 'Custom seal color',
  changeCoverPill: 'Change Cover Photo',
  revealEditHint: 'Click either line inside the card to edit the reveal message',
  addScheduleEvent: '+ Add Schedule Event',
  addBoxToSection: '+ Add Box to This Section',
  addBox: '+ Add Box',
  deleteSection: 'Delete Section',
  photoModalTitle: 'Change Invitation Photo',
  photoModalSub: 'Upload your photo — it automatically updates the hero cover and all link previews',
  photoDropCta: 'Click here to upload or drag & drop your photo',
  photoDropHint: 'JPG, PNG or WEBP — high resolution recommended',
  photoUsingDefault: 'Using default occasion photo',
  doneBtn: 'Done',
  coStep1: '1. Complete Transfer',
  coStep2: '2. Upload Receipt for Quick Review',
  coReviewNote: 'We will review your transfer receipt within minutes — once approved, your invitation link unlocks automatically here.',
  coInstaTitle: 'Pay to receive your ready invitation link',
  coVfTitle: 'Pay to receive your ready invitation link',
  coOpenInsta: (p) => `Open InstaPay to Pay ${p} EGP`,
  coOpenVf: (p) => `Launch Wallet Transfer (${p} EGP)`,
  coCopy: 'Copy',
  coCopied: 'Copied',
  coFullName: 'Full Name',
  coContact: 'Phone or Email',
  coTxRef: 'Transfer Reference Number',
  coUploadReceipt: 'Upload transfer receipt screenshot (required)',
  coReceiptUploaded: '✓ Receipt uploaded:',
  coConfirmBtn: (p) => `Submit Receipt for Review (${p} EGP)`,
  coVerifying: 'Uploading receipt & submitting for review...',
  coErrName: 'Please enter your full name.',
  coErrContact: 'Please enter your phone number or email.',
  coErrRef: 'Please enter the transfer reference number from your receipt.',
  coErrReceipt: 'Please upload your transfer receipt screenshot to verify payment.',
  coErrVerify: 'Could not verify payment. Please double-check your details and try again.',
  occasionLabels: {
    wedding: 'Wedding',
    engagement: 'Engagement',
    katb_ketab: 'Marriage Contract',
    birthday: 'Birthday',
    graduation: 'Graduation',
    baby_shower: 'Baby Shower / Sebou',
    custom: 'Special Event',
  },
  pkgBasicName: 'Basic Plan',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Digital invitation in 1 language only',
    'Full editing of texts, colors, icons, fonts, photos & sections',
    'Live countdown + Save The Date calendar + venue map location',
    'Invitation link',
  ],
  pkgVipFeatures: [
    'Theme-matched 3D gatefold envelope + wax seal & opening animation',
    'Interactive WhatsApp RSVP wax seal button',
    'Bilingual (2 languages) + Arabic/Egyptian/English song library or audio upload',
    'Custom WhatsApp link preview & personalized invitation favicon',
  ],
};

const FR: StudioDict = {
  ...EN,
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Cliquez sur un texte ou une icône pour modifier',
  siteLangLabel: 'Langue du site',
  homeBtnLabel: 'Accueil',
  tabEnvelope: 'Enveloppe',
  tabReveal: 'Ouverture',
  tabInside: 'Contenu',
  undoLabel: 'Annuler (Ctrl+Z)',
  redoLabel: 'Rétablir (Ctrl+Y)',
  autoSavedLabel: 'Enregistré ✓',
  resetTemplateBtn: 'Réinitialiser',
  photoZoomLabel: 'Zoom Photo',
  photoPosYLabel: 'Position Verticale',
  photoPosXLabel: 'Position Horizontale',
  photoResetFrame: 'Réinitialiser le cadrage',
  photoLiveHint: 'Ajustez le cadrage pour garder le titre bien lisible en haut',
  dressCodeColorLabel: 'Couleur de la tenue',
  addColorSwatch: '+ Couleur',
  s4Publishing: 'Création de votre lien court...',
  s4ShortLinkLabel: 'Votre lien court :',
  startHeroTitle: 'Façonnez votre moment avec NASJ',
  startStep1Title: 'Choisissez votre Modèle d’Invitation',
  startStep1Sub: 'Personnalisez tous les textes, couleurs, photos et musiques ensuite',
  startStep2Title: 'Choisissez votre Forfait',
  startStep2Sub: 'Basique : invitation directe 1 langue sans musique ; VIP ajoute enveloppe 3D, musique, 2 langues et RSVP',
  startCtaPrefix: 'Commencer la personnalisation',
  startFooterNote: 'Personnalisation gratuite — payez uniquement pour débloquer le lien final',
  steps: ['1. Début', '2. Détails', '3. Design', '4. Commande'],
  s1OccasionTitle: '1. Choisir l’Occasion',
  s1OccasionHint: 'Changer d’occasion met à jour les textes, la photo et la chanson automatiquement.',
  s1InviteLangsTitle: '2. Langue de l’Invitation',
  s1SingleLang: '1 langue',
  s1Bilingual: 'Bilingue (2)',
  s1AddLang: '+ Ajouter une langue',
  s1NamesTitle: '3. Noms & Monogramme',
  s1FirstName: 'Premier Nom',
  s1MainTitle: 'Nom / Titre',
  s1SecondName: 'Deuxième Nom',
  s1SealLeft: 'Initiale (Gauche)',
  s1SealRight: 'Initiale (Droite)',
  s1SealSingle: 'Initiale du Sceau',
  s2DateVenueTitle: 'Date & Lieu',
  s2EventDateLabel: 'Date et Heure',
  s2VenueName: 'Nom du Lieu',
  s2MapsUrl: 'Lien Google Maps',
  s2RsvpTitle: 'Numéro WhatsApp RSVP',
  s2UpgradeVip: 'Passer au VIP',
  s2SectionsTitle: 'Afficher / Masquer les Sections',
  s2SectionLabels: {
    intro: 'Introduction & Verset',
    countdown: 'Compte à rebours',
    calendar: 'Calendrier',
    schedule: 'Programme',
    venue: 'Lieu & Carte',
    guidelines: 'Moments Ensemble',
    gratitude: 'Message de Remerciement',
  },
  s2CustomSections: 'Sections Personnalisées',
  s2AddSection: '+ Ajouter une section',
  s2Delete: 'Supprimer',
  s2RestoreHidden: (n) => `Restaurer ${n} élément(s) masqué(s)`,
  s3ThemeTitle: 'Couleur du Thème & Enveloppe',
  s3ThemeDesc: 'Synchronise titres, enveloppe, cartes et ornements instantanément',
  s3SealTitle: 'Couleur du Sceau de Cire',
  s3SealDesc: 'S’harmonise avec le thème ou choisissez une couleur libre',
  s3Auto: 'Auto',
  s3PhotoBoxTitle: 'Photo de l’Événement',
  s3PhotoBoxCta: 'Cliquez ici pour importer votre photo',
  s3PhotoBoxSub: 'Met à jour la couverture et l’aperçu automatiquement',
  s3PhotoChooseNew: 'Choisir une nouvelle photo',
  s3ResetPhoto: 'Réinitialiser la photo',
  s3SongTitle: 'Chanson de l’Invitation',
  s3SongEnabled: 'Activée',
  s3SongDefault: 'Par défaut',
  s3SongSearchPh: 'Rechercher en arabe ou anglais...',
  s3SongSearchBtn: 'Chercher',
  s3SongUploadCta: 'Ou importer votre fichier audio (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Résultats en direct :',
  s3SongLibHeading: 'Bibliothèque de chansons :',
  s3SongActive: 'Active',
  s3SongPlay: 'Écouter',
  s3SongSelect: 'Choisir',
  s3SongNoResults: 'Aucun résultat — essayez un autre titre ou importez votre audio.',
  s3SongSearchErr: 'Recherche indisponible — choisissez dans la bibliothèque ou importez un fichier.',
  s3SongCustomArtist: 'Audio personnalisé',
  songCats: { all: 'Tout', ar: 'Arabe / Égyptien', birthday: 'Anniversaire', graduation: 'Diplôme', baby_shower: 'Naissance', en: 'Anglais' },
  s3BgTitle: 'Couleurs de Fond & Cartes',
  s3BgPrimary: 'Fond Principal',
  s3BgAlt: 'Fond Alternatif',
  s3CardBg: 'Couleur des Cartes',
  s3EnvelopeTitle: 'Textes de l’Enveloppe',
  s3RevealLine1: 'Ligne 1 (après ouverture)',
  s3RevealLine2: 'Ligne 2 (calligraphie)',
  s3EnvelopeCta: 'Texte pour ouvrir',
  s3FontsTitle: 'Typographie',
  s3ArabicFont: 'Police Arabe',
  s3DisplayFont: 'Police des Titres',
  s4OrderTitle: 'Finaliser la Commande sur le Site',
  s4MostPopular: 'Populaire',
  s4PayInstapay: 'Payer via InstaPay',
  s4PayVf: 'Payer via Portefeuille Électronique',
  s4LinkTitleLocked: 'Lien Permanent de l’Invitation',
  s4LinkTitleUnlocked: 'Paiement Confirmé — Lien Débloqué ✓',
  s4LockedBadge: 'Verrouillé',
  s4UnlockedBadge: 'Débloqué',
  s4LockedHint: 'Choisissez un mode de paiement ci-dessus pour débloquer votre lien.',
  s4CopyLink: 'Copier le lien de l’invitation',
  s4LinkCopied: 'Lien copié !',
  edText: 'Texte',
  edScopeTheme: 'Tout le Thème',
  edScopeSingle: 'Cet Élément Seul',
  edThemeColor: 'Couleur du Thème',
  edSingleColor: 'Couleur de cet Élément',
  edBgColor: 'Fond de Page',
  edFont: 'Police',
  edReset: 'Réinitialiser',
  edResetStyle: 'Effacer le style',
  edAddItem: 'Ajouter',
  edDelete: 'Supprimer',
  edHide: 'Masquer',
  edClickHint: 'Cliquer pour modifier',
  edChooseIcon: 'Choisir une Icône',
  edHarmonyPrompt: 'Thème harmonieux suggéré :',
  edHarmonyBtn: 'Appliquer ce thème au reste de l’invitation',
  edSizePos: 'Taille & Position (ou glissez l’élément)',
  edCustomColor: 'Couleur personnalisée',
  edCustomBg: 'Fond personnalisé',
  edCustomSeal: 'Couleur de sceau personnalisée',
  changeCoverPill: 'Changer la Photo',
  revealEditHint: 'Cliquez sur une ligne pour modifier le texte d’ouverture',
  addScheduleEvent: '+ Ajouter un événement',
  addBoxToSection: '+ Ajouter une carte',
  addBox: '+ Ajouter une carte',
  deleteSection: 'Supprimer la section',
  photoModalTitle: 'Changer la Photo de l’Invitation',
  photoModalSub: 'Importez votre photo — met à jour la couverture et tous les aperçus',
  photoDropCta: 'Cliquez ici ou glissez votre photo',
  photoDropHint: 'JPG, PNG ou WEBP — haute qualité recommandée',
  photoUsingDefault: 'Photo par défaut utilisée',
  doneBtn: 'Terminé',
  coStep1: '1. Effectuer le Paiement',
  coStep2: '2. Confirmer et Débloquer le Lien',
  coInstaTitle: 'Payer & Confirmer via InstaPay',
  coVfTitle: 'Payer via Portefeuille Électronique',
  coOpenInsta: (p) => `Ouvrir InstaPay (${p} EGP)`,
  coOpenVf: (p) => `Lancer le transfert (${p} EGP)`,
  coCopy: 'Copier',
  coCopied: 'Copié',
  coFullName: 'Nom complet',
  coContact: 'Téléphone ou E-mail',
  coTxRef: 'Référence de transfert',
  coUploadReceipt: 'Importer la capture du reçu (obligatoire)',
  coReceiptUploaded: '✓ Reçu importé :',
  coConfirmBtn: (p) => `Confirmer et Débloquer le Lien (${p} EGP)`,
  coVerifying: 'Vérification en cours...',
  coErrName: 'Veuillez saisir votre nom complet.',
  coErrContact: 'Veuillez saisir votre téléphone ou e-mail.',
  coErrRef: 'Veuillez saisir la référence du transfert.',
  coErrReceipt: 'Veuillez importer la capture du reçu.',
  coErrVerify: 'Impossible de vérifier le paiement. Vérifiez vos informations.',
  occasionLabels: {
    wedding: 'Mariage',
    engagement: 'Fiançailles',
    katb_ketab: 'Cérémonie de Mariage',
    birthday: 'Anniversaire',
    graduation: 'Remise des Diplômes',
    baby_shower: 'Naissance / Baby Shower',
    custom: 'Événement Spécial',
  },
  pkgBasicName: 'Forfait Basique',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Invitation digitale en 1 seule langue',
    'Édition complète des textes, couleurs, icônes, polices, photos et sections',
    'Compte à rebours + Calendrier + Localisation sur la carte',
    'Lien d’invitation',
  ],
  pkgVipFeatures: [
    'Enveloppe 3D assortie au thème + sceau de cire et animation d’ouverture',
    'Bouton de confirmation WhatsApp (RSVP)',
    'Bilingue (2 langues) + bibliothèque musicale ou import audio',
    'Aperçu WhatsApp et icône personnalisée',
  ],
};

const DE: StudioDict = {
  ...EN,
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Auf Text oder Symbol klicken zum Bearbeiten',
  siteLangLabel: 'Sprache',
  tabEnvelope: 'Umschlag',
  tabReveal: 'Öffnung',
  tabInside: 'Inhalt',
  undoLabel: 'Rückgängig (Ctrl+Z)',
  redoLabel: 'Wiederholen (Ctrl+Y)',
  autoSavedLabel: 'Gespeichert ✓',
  resetTemplateBtn: 'Zurücksetzen',
  photoZoomLabel: 'Foto-Zoom',
  photoPosYLabel: 'Vertikale Position',
  photoPosXLabel: 'Horizontale Position',
  photoResetFrame: 'Ausschnitt zurücksetzen',
  photoLiveHint: 'Bild so ausrichten, dass der Titel oben frei bleibt',
  dressCodeColorLabel: 'Dresscode-Farbe',
  addColorSwatch: '+ Farbe',
  s4Publishing: 'Kurzlink wird erstellt...',
  s4ShortLinkLabel: 'Ihr kurzer Einladungslink:',
  startHeroTitle: 'Gestalte deinen Moment mit NASJ',
  startStep1Title: 'Einladungsvorlage wählen',
  startStep1Sub: 'Alle Texte, Farben, Fotos und Musik sind anschließend frei anpassbar',
  startStep2Title: 'Paket auswählen',
  startStep2Sub: 'Basispaket: direkte 1-Sprach-Einladung ohne Musik; VIP inklusive 3D-Umschlag, Musik, 2 Sprachen & RSVP',
  startCtaPrefix: 'Jetzt anpassen',
  startFooterNote: 'Kostenlos testen — Zahlung erst beim Freischalten des Links',
  steps: ['1. Start', '2. Details', '3. Design', '4. Bestellen'],
  s1OccasionTitle: '1. Anlass wählen',
  s1OccasionHint: 'Beim Wechsel werden Texte, Titelbild und Standard-Song automatisch angepasst.',
  s1InviteLangsTitle: '2. Einladungssprache',
  s1SingleLang: '1 Sprache',
  s1Bilingual: 'Zweisprachig (2)',
  s1AddLang: '+ Sprache hinzufügen',
  s1NamesTitle: '3. Namen & Monogramm',
  s1FirstName: 'Erster Name',
  s1MainTitle: 'Name / Titel',
  s1SecondName: 'Zweiter Name',
  s1SealLeft: 'Siegel (Links)',
  s1SealRight: 'Siegel (Rechts)',
  s1SealSingle: 'Siegel-Initiale',
  s2DateVenueTitle: 'Datum & Ort',
  s2EventDateLabel: 'Datum & Uhrzeit',
  s2VenueName: 'Name der Location',
  s2MapsUrl: 'Google Maps Link',
  s2RsvpTitle: 'WhatsApp RSVP-Nummer',
  s2UpgradeVip: 'Auf VIP wechseln',
  s2SectionsTitle: 'Abschnitte anzeigen / ausblenden',
  s2SectionLabels: {
    intro: 'Einleitung & Vers',
    countdown: 'Countdown',
    calendar: 'Kalender',
    schedule: 'Zeitplan',
    venue: 'Ort & Karte',
    guidelines: 'Gemeinsame Momente',
    gratitude: 'Dankesnachricht',
  },
  s2CustomSections: 'Eigene Abschnitte',
  s2AddSection: '+ Abschnitt hinzufügen',
  s2Delete: 'Löschen',
  s2RestoreHidden: (n) => `${n} ausgeblendete(s) Element(e) wiederherstellen`,
  s3ThemeTitle: 'Themen- & Umschlagfarbe',
  s3ThemeDesc: 'Synchronisiert sofort Überschriften, Umschlag, Karten & Ornamente',
  s3SealTitle: 'Wachssiegel-Farbe',
  s3SealDesc: 'Passt sich automatisch an oder wählen Sie eine eigene Farbe',
  s3Auto: 'Auto',
  s3PhotoBoxTitle: 'Titelbild hochladen',
  s3PhotoBoxCta: 'Hier klicken zum Foto-Upload',
  s3PhotoBoxSub: 'Aktualisiert Titelbild & Link-Vorschau automatisch',
  s3PhotoChooseNew: 'Neues Foto wählen',
  s3ResetPhoto: 'Standardfoto wiederherstellen',
  s3SongTitle: 'Einladungsmusik',
  s3SongEnabled: 'Aktiv',
  s3SongDefault: 'Standard',
  s3SongSearchPh: 'Auf Arabisch oder Englisch suchen...',
  s3SongSearchBtn: 'Suchen',
  s3SongUploadCta: 'Oder eigene Audiodatei hochladen (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Suchergebnisse:',
  s3SongLibHeading: 'Musikbibliothek:',
  s3SongActive: 'Aktiv',
  s3SongPlay: 'Abspielen',
  s3SongSelect: 'Wählen',
  s3SongNoResults: 'Keine Ergebnisse — versuchen Sie einen anderen Titel oder laden Sie Audio hoch.',
  s3SongSearchErr: 'Live-Suche nicht erreichbar — wählen Sie aus der Bibliothek oder laden Sie eine Datei hoch.',
  s3SongCustomArtist: 'Eigene Audiodatei',
  songCats: { all: 'Alle', ar: 'Arabisch', birthday: 'Geburtstag', graduation: 'Abschluss', baby_shower: 'Baby', en: 'Englisch' },
  s3BgTitle: 'Hintergrund- & Kartenfarben',
  s3BgPrimary: 'Haupt-Hintergrund',
  s3BgAlt: 'Alternativer Hintergrund',
  s3CardBg: 'Kartenfarbe',
  s3EnvelopeTitle: 'Umschlag-Texte',
  s3RevealLine1: 'Zeile 1 nach Öffnen',
  s3RevealLine2: 'Zeile 2 (Schreibschrift)',
  s3EnvelopeCta: 'Öffnen-Hinweis',
  s3FontsTitle: 'Schriftarten',
  s3ArabicFont: 'Arabische Schrift',
  s3DisplayFont: 'Überschriften-Schrift',
  s4OrderTitle: 'Direkt auf der Website bezahlen',
  s4MostPopular: 'Beliebt',
  s4PayInstapay: 'Mit InstaPay zahlen',
  s4PayVf: 'Mit E-Wallet zahlen',
  s4LinkTitleLocked: 'Dauerhafter Einladungslink',
  s4LinkTitleUnlocked: 'Zahlung bestätigt — Link frei ✓',
  s4LockedBadge: 'Gesperrt',
  s4UnlockedBadge: 'Freigeschaltet',
  s4LockedHint: 'Wählen Sie oben eine Zahlungsmethode, um Ihren Beleg zu senden und den Link freizuschalten.',
  s4CopyLink: 'Einladungslink kopieren',
  s4LinkCopied: 'Link kopiert!',
  edText: 'Text',
  edScopeTheme: 'Gesamtes Thema',
  edScopeSingle: 'Nur dieses Element',
  edThemeColor: 'Gesamte Themenfarbe',
  edSingleColor: 'Farbe dieses Elements',
  edBgColor: 'Seitenhintergrund',
  edFont: 'Schriftart',
  edReset: 'Zurücksetzen',
  edResetStyle: 'Stil zurücksetzen',
  edAddItem: 'Hinzufügen',
  edDelete: 'Löschen',
  edHide: 'Ausblenden',
  edClickHint: 'Zum Bearbeiten klicken',
  edChooseIcon: 'Symbol auswählen',
  edHarmonyPrompt: 'Passendes Farbthema vorgeschlagen:',
  edHarmonyBtn: 'Passendes Thema auf die Einladung anwenden',
  edSizePos: 'Größe & Position (oder Element ziehen)',
  edCustomColor: 'Eigene Farbe',
  edCustomBg: 'Eigener Hintergrund',
  edCustomSeal: 'Eigene Siegelfarbe',
  changeCoverPill: 'Foto ändern',
  revealEditHint: 'Klicken Sie auf eine Zeile, um den Öffnungstext zu bearbeiten',
  addScheduleEvent: '+ Programmpunkt hinzufügen',
  addBoxToSection: '+ Karte hinzufügen',
  addBox: '+ Karte hinzufügen',
  deleteSection: 'Abschnitt löschen',
  photoModalTitle: 'Einladungsfoto ändern',
  photoModalSub: 'Foto hochladen — aktualisiert Titelbild und alle Vorschauen automatisch',
  photoDropCta: 'Hier klicken oder Foto hierher ziehen',
  photoDropHint: 'JPG, PNG oder WEBP — hohe Auflösung empfohlen',
  photoUsingDefault: 'Standardfoto wird verwendet',
  doneBtn: 'Fertig',
  coStep1: '1. Zahlung abschließen',
  coStep2: '2. Zahlung bestätigen & Link freischalten',
  coInstaTitle: 'Per InstaPay zahlen',
  coVfTitle: 'Per E-Wallet zahlen',
  coOpenInsta: (p) => `InstaPay öffnen (${p} EGP)`,
  coOpenVf: (p) => `Transfer starten (${p} EGP)`,
  coCopy: 'Kopieren',
  coCopied: 'Kopiert',
  coFullName: 'Vollständiger Name',
  coContact: 'Telefon oder E-Mail',
  coTxRef: 'Überweisungsreferenz',
  coUploadReceipt: 'Beleg-Screenshot hochladen (erforderlich)',
  coReceiptUploaded: '✓ Beleg hochgeladen:',
  coConfirmBtn: (p) => `Bestätigen & Link freischalten (${p} EGP)`,
  coVerifying: 'Zahlung wird geprüft...',
  coErrName: 'Bitte geben Sie Ihren vollständigen Namen ein.',
  coErrContact: 'Bitte geben Sie Telefonnummer oder E-Mail ein.',
  coErrRef: 'Bitte geben Sie die Referenznummer ein.',
  coErrReceipt: 'Bitte laden Sie einen Beleg-Screenshot hoch.',
  coErrVerify: 'Zahlung konnte nicht bestätigt werden. Bitte prüfen Sie Ihre Angaben.',
  occasionLabels: {
    wedding: 'Hochzeit',
    engagement: 'Verlobung',
    katb_ketab: 'Trauung / Ehevertrag',
    birthday: 'Geburtstag',
    graduation: 'Abschlussfeier',
    baby_shower: 'Babyparty',
    custom: 'Besonderes Event',
  },
  pkgBasicName: 'Basispaket',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Digitale Einladung in nur 1 Sprache',
    'Vollständige Bearbeitung von Texten, Farben, Symbolen, Schriften, Fotos & Abschnitten',
    'Countdown + Kalender + Standort auf der Karte',
    'Einladungslink',
  ],
  pkgVipFeatures: [
    'Farblich passender 3D-Umschlag + Wachssiegel & Öffnungsanimation',
    'WhatsApp-Zusagen-Button (RSVP)',
    'Zweisprachig (2 Sprachen) + Musikbibliothek oder eigener Audio-Upload',
    'Individuelle WhatsApp-Vorschau & personalisiertes Icon',
  ],
};

const ES: StudioDict = {
  ...EN,
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Haz clic en cualquier texto o icono para editar',
  siteLangLabel: 'Idioma',
  tabEnvelope: 'Sobre',
  tabReveal: 'Apertura',
  tabInside: 'Contenido',
  undoLabel: 'Deshacer (Ctrl+Z)',
  redoLabel: 'Rehacer (Ctrl+Y)',
  autoSavedLabel: 'Guardado ✓',
  resetTemplateBtn: 'Restablecer',
  photoZoomLabel: 'Zoom de Foto',
  photoPosYLabel: 'Posición Vertical',
  photoPosXLabel: 'Posición Horizontal',
  photoResetFrame: 'Restablecer encuadre',
  photoLiveHint: 'Ajusta el encuadre para mantener el título superior despejado',
  dressCodeColorLabel: 'Color de Vestimenta',
  addColorSwatch: '+ Color',
  s4Publishing: 'Generando tu enlace corto...',
  s4ShortLinkLabel: 'Tu enlace corto:',
  startHeroTitle: 'Diseña tu momento con NASJ',
  startStep1Title: 'Elige tu Plantilla de Invitación',
  startStep1Sub: 'Personaliza textos, colores, sobre, fotos y música en segundos',
  startStep2Title: 'Elige tu Paquete',
  startStep2Sub: 'Básico: invitación directa en 1 idioma sin música; VIP incluye sobre 3D, música, 2 idiomas y RSVP',
  startCtaPrefix: 'Empezar a Editar Ahora',
  startFooterNote: 'Edición gratuita — paga solo al desbloquear tu enlace final',
  steps: ['1. Inicio', '2. Detalles', '3. Diseño', '4. Pedido'],
  s1OccasionTitle: '1. Elegir Ocasión',
  s1OccasionHint: 'Cambiar de ocasión actualiza textos, foto de portada y canción automáticamente.',
  s1InviteLangsTitle: '2. Idioma de la Invitación',
  s1SingleLang: '1 idioma',
  s1Bilingual: 'Bilingüe (2)',
  s1AddLang: '+ Añadir idioma',
  s1NamesTitle: '3. Nombres y Monograma',
  s1FirstName: 'Primer Nombre',
  s1MainTitle: 'Nombre / Título',
  s1SecondName: 'Segundo Nombre',
  s1SealLeft: 'Inicial (Izq.)',
  s1SealRight: 'Inicial (Der.)',
  s1SealSingle: 'Inicial del Sello',
  s2DateVenueTitle: 'Fecha y Lugar',
  s2EventDateLabel: 'Fecha y Hora',
  s2VenueName: 'Nombre del Lugar',
  s2MapsUrl: 'Enlace Google Maps',
  s2RsvpTitle: 'Número WhatsApp RSVP',
  s2UpgradeVip: 'Cambiar a VIP',
  s2SectionsTitle: 'Mostrar / Ocultar Secciones',
  s2SectionLabels: {
    intro: 'Introducción y Versículo',
    countdown: 'Cuenta Regresiva',
    calendar: 'Calendario',
    schedule: 'Programa',
    venue: 'Lugar y Mapa',
    guidelines: 'Momentos Juntos',
    gratitude: 'Agradecimiento',
  },
  s2CustomSections: 'Secciones Personalizadas',
  s2AddSection: '+ Añadir sección',
  s2Delete: 'Eliminar',
  s2RestoreHidden: (n) => `Restaurar ${n} elemento(s) oculto(s)`,
  s3ThemeTitle: 'Color del Tema y Sobre',
  s3ThemeDesc: 'Sincroniza títulos, sobre, tarjetas y adornos al instante',
  s3SealTitle: 'Color del Sello de Cera',
  s3SealDesc: 'Combina con el tema o elige un color personalizado',
  s3Auto: 'Auto',
  s3PhotoBoxTitle: 'Foto del Evento',
  s3PhotoBoxCta: 'Haz clic aquí para subir tu foto',
  s3PhotoBoxSub: 'Actualiza la portada y la vista previa automáticamente',
  s3PhotoChooseNew: 'Elegir nueva foto',
  s3ResetPhoto: 'Restaurar foto predeterminada',
  s3SongTitle: 'Canción de la Invitación',
  s3SongEnabled: 'Activa',
  s3SongDefault: 'Predeterminada',
  s3SongSearchPh: 'Buscar en árabe o inglés...',
  s3SongSearchBtn: 'Buscar',
  s3SongUploadCta: 'O sube tu propio archivo de audio (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Resultados en vivo:',
  s3SongLibHeading: 'Biblioteca de canciones:',
  s3SongActive: 'Activa',
  s3SongPlay: 'Reproducir',
  s3SongSelect: 'Elegir',
  s3SongNoResults: 'Sin resultados — prueba otro término o sube tu audio.',
  s3SongSearchErr: 'Búsqueda no disponible — elige de la biblioteca o sube tu archivo.',
  s3SongCustomArtist: 'Audio propio',
  songCats: { all: 'Todo', ar: 'Árabe / Egipcio', birthday: 'Cumpleaños', graduation: 'Graduación', baby_shower: 'Bebé', en: 'Inglés' },
  s3BgTitle: 'Colores de Fondo y Tarjetas',
  s3BgPrimary: 'Fondo Principal',
  s3BgAlt: 'Fondo Alternativo',
  s3CardBg: 'Color de Tarjetas',
  s3EnvelopeTitle: 'Textos del Sobre',
  s3RevealLine1: 'Línea 1 al abrir',
  s3RevealLine2: 'Línea 2 (caligrafía)',
  s3EnvelopeCta: 'Texto para abrir',
  s3FontsTitle: 'Tipografía',
  s3ArabicFont: 'Fuente Árabe',
  s3DisplayFont: 'Fuente de Títulos',
  s4OrderTitle: 'Completa tu Pago en el Sitio',
  s4MostPopular: 'Popular',
  s4PayInstapay: 'Pagar con InstaPay',
  s4PayVf: 'Pagar con Billetera Electrónica',
  s4LinkTitleLocked: 'Enlace Permanente',
  s4LinkTitleUnlocked: 'Pago Verificado — Enlace Desbloqueado ✓',
  s4LockedBadge: 'Bloqueado',
  s4UnlockedBadge: 'Activo',
  s4LockedHint: 'Elige un método de pago arriba para confirmar y desbloquear tu enlace.',
  s4CopyLink: 'Copiar Enlace de Invitación',
  s4LinkCopied: '¡Enlace copiado!',
  edText: 'Texto',
  edScopeTheme: 'Todo el Tema',
  edScopeSingle: 'Solo Este Elemento',
  edThemeColor: 'Color del Tema',
  edSingleColor: 'Color de Este Elemento',
  edBgColor: 'Fondo de Página',
  edFont: 'Fuente',
  edReset: 'Restablecer',
  edResetStyle: 'Quitar estilo',
  edAddItem: 'Añadir',
  edDelete: 'Eliminar',
  edHide: 'Ocultar',
  edClickHint: 'Clic para editar',
  edChooseIcon: 'Elige un Icono',
  edHarmonyPrompt: 'Tema armonioso sugerido:',
  edHarmonyBtn: 'Aplicar tema armonioso al resto',
  edSizePos: 'Tamaño y Posición (o arrastra el elemento)',
  edCustomColor: 'Color personalizado',
  edCustomBg: 'Fondo personalizado',
  edCustomSeal: 'Color de sello personalizado',
  changeCoverPill: 'Cambiar Foto',
  revealEditHint: 'Haz clic en cualquier línea para editar el mensaje de apertura',
  addScheduleEvent: '+ Añadir evento',
  addBoxToSection: '+ Añadir tarjeta',
  addBox: '+ Añadir tarjeta',
  deleteSection: 'Eliminar sección',
  photoModalTitle: 'Cambiar Foto de la Invitación',
  photoModalSub: 'Sube tu foto — actualiza la portada y todas las vistas previas',
  photoDropCta: 'Haz clic aquí o arrastra tu foto',
  photoDropHint: 'JPG, PNG o WEBP — alta resolución recomendada',
  photoUsingDefault: 'Usando foto predeterminada',
  doneBtn: 'Listo',
  coStep1: '1. Realizar el Pago',
  coStep2: '2. Confirmar y Desbloquear Enlace',
  coInstaTitle: 'Pagar con InstaPay',
  coVfTitle: 'Pagar con Billetera Electrónica',
  coOpenInsta: (p) => `Abrir InstaPay (${p} EGP)`,
  coOpenVf: (p) => `Iniciar transferencia (${p} EGP)`,
  coCopy: 'Copiar',
  coCopied: 'Copiado',
  coFullName: 'Nombre completo',
  coContact: 'Teléfono o Correo',
  coTxRef: 'Número de referencia',
  coUploadReceipt: 'Subir captura del recibo (obligatorio)',
  coReceiptUploaded: '✓ Recibo adjunto:',
  coConfirmBtn: (p) => `Confirmar Pago y Desbloquear (${p} EGP)`,
  coVerifying: 'Verificando pago...',
  coErrName: 'Por favor ingresa tu nombre completo.',
  coErrContact: 'Por favor ingresa tu teléfono o correo.',
  coErrRef: 'Por favor ingresa el número de referencia.',
  coErrReceipt: 'Por favor sube la captura del comprobante.',
  coErrVerify: 'No pudimos verificar el pago. Revisa los datos e intenta de nuevo.',
  occasionLabels: {
    wedding: 'Boda',
    engagement: 'Compromiso',
    katb_ketab: 'Ceremonia Matrimonial',
    birthday: 'Cumpleaños',
    graduation: 'Graduación',
    baby_shower: 'Baby Shower',
    custom: 'Evento Especial',
  },
  pkgBasicName: 'Plan Básico',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Invitación digital en 1 solo idioma',
    'Edición completa de textos, colores, iconos, fuentes, fotos y secciones',
    'Cuenta regresiva + Calendario + Ubicación en el mapa',
    'Enlace de invitación',
  ],
  pkgVipFeatures: [
    'Sobre 3D a juego con el tema + sello de cera y animación de apertura',
    'Botón de confirmación por WhatsApp (RSVP)',
    'Bilingüe (2 idiomas) + biblioteca musical o subida de audio',
    'Vista previa en WhatsApp e icono personalizado',
  ],
};

const TR: StudioDict = {
  ...EN,
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Düzenlemek için herhangi bir metne veya ikona dokunun',
  siteLangLabel: 'Site Dili',
  tabEnvelope: 'Zarf',
  tabReveal: 'Açılış',
  tabInside: 'İçerik',
  undoLabel: 'Geri Al (Ctrl+Z)',
  redoLabel: 'Yinele (Ctrl+Y)',
  autoSavedLabel: 'Kaydedildi ✓',
  resetTemplateBtn: 'Sıfırla',
  photoZoomLabel: 'Fotoğraf Yakınlaştır',
  photoPosYLabel: 'Dikey Konum',
  photoPosXLabel: 'Yatay Konum',
  photoResetFrame: 'Kadrajı Sıfırla',
  photoLiveHint: 'Üstteki başlık net kalacak şekilde fotoğrafı hizalayın',
  dressCodeColorLabel: 'Kıyafet Rengi',
  addColorSwatch: '+ Renk',
  s4Publishing: 'Kısa bağlantınız oluşturuluyor...',
  s4ShortLinkLabel: 'Kısa Davetiye Bağlantınız:',
  startHeroTitle: 'Anını NASJ ile Tasarla',
  startStep1Title: 'Davetiye Şablonunuzu Seçin',
  startStep1Sub: 'Tüm metinleri, renkleri, zarfı, fotoğrafı ve şarkıyı özgürce düzenleyin',
  startStep2Title: 'Paketinizi Seçin',
  startStep2Sub: 'Temel Paket tek dilli ve müziksiz doğrudan davetiye; VIP pakette 3D zarf, müzik, 2 dil ve LCV bulunur',
  startCtaPrefix: 'Düzenlemeye Başla',
  startFooterNote: 'Ücretsiz düzenleme — ödeme yalnızca final bağlantıyı açarken',
  steps: ['1. Başlangıç', '2. Detaylar', '3. Tasarım', '4. Sipariş'],
  s1OccasionTitle: '1. Etkinlik Türü',
  s1OccasionHint: 'Etkinlik değiştiğinde metinler, kapak fotoğrafı ve varsayılan şarkı otomatik güncellenir.',
  s1InviteLangsTitle: '2. Davetiye Dili',
  s1SingleLang: 'Tek dil',
  s1Bilingual: 'Çift dil (2)',
  s1AddLang: '+ Dil Ekle',
  s1NamesTitle: '3. İsimler ve Mühür',
  s1FirstName: 'Birinci İsim',
  s1MainTitle: 'İsim / Başlık',
  s1SecondName: 'İkinci İsim',
  s1SealLeft: 'Sol Harf',
  s1SealRight: 'Sağ Harf',
  s1SealSingle: 'Mühür Harfi',
  s2DateVenueTitle: 'Tarih ve Mekan',
  s2EventDateLabel: 'Tarih ve Saat',
  s2VenueName: 'Mekan Adı',
  s2MapsUrl: 'Google Haritalar Linki',
  s2RsvpTitle: 'WhatsApp LCV Numarası',
  s2UpgradeVip: 'VIP’ye Geç',
  s2SectionsTitle: 'Bölümleri Göster / Gizle',
  s2SectionLabels: {
    intro: 'Giriş ve Ayet',
    countdown: 'Geri Sayım',
    calendar: 'Takvim',
    schedule: 'Program',
    venue: 'Mekan ve Harita',
    guidelines: 'Özel Anlar',
    gratitude: 'Teşekkür Mesajı',
  },
  s2CustomSections: 'Özel Bölümler',
  s2AddSection: '+ Bölüm Ekle',
  s2Delete: 'Sil',
  s2RestoreHidden: (n) => `${n} gizli öğeyi geri getir`,
  s3ThemeTitle: 'Tema ve Zarf Rengi',
  s3ThemeDesc: 'Başlıkları, zarfı, kartları ve süslemeleri anında senkronize eder',
  s3SealTitle: 'Mühür Rengi',
  s3SealDesc: 'Tema ile otomatik uyum sağlar veya özel renk seçin',
  s3Auto: 'Oto',
  s3PhotoBoxTitle: 'Etkinlik Fotoğrafı',
  s3PhotoBoxCta: 'Fotoğraf yüklemek için tıklayın',
  s3PhotoBoxSub: 'Kapak ve bağlantı önizlemesini otomatik günceller',
  s3PhotoChooseNew: 'Yeni Fotoğraf Seç',
  s3ResetPhoto: 'Varsayılan fotoğrafa dön',
  s3SongTitle: 'Davetiye Müziği',
  s3SongEnabled: 'Aktif',
  s3SongDefault: 'Varsayılan',
  s3SongSearchPh: 'Arapça veya İngilizce şarkı ara...',
  s3SongSearchBtn: 'Ara',
  s3SongUploadCta: 'Veya cihazınızdan ses dosyası yükleyin (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Canlı Arama Sonuçları:',
  s3SongLibHeading: 'Şarkı Kütüphanesi:',
  s3SongActive: 'Seçili',
  s3SongPlay: 'Çal',
  s3SongSelect: 'Seç',
  s3SongNoResults: 'Sonuç bulunamadı — başka bir isim deneyin veya ses yükleyin.',
  s3SongSearchErr: 'Canlı aramaya ulaşılamadı — kütüphaneden seçin veya dosya yükleyin.',
  s3SongCustomArtist: 'Özel Ses',
  songCats: { all: 'Tümü', ar: 'Arapça / Mısır', birthday: 'Doğum Günü', graduation: 'Mezuniyet', baby_shower: 'Bebek', en: 'İngilizce' },
  s3BgTitle: 'Arka Plan ve Kart Renkleri',
  s3BgPrimary: 'Ana Arka Plan',
  s3BgAlt: 'Alternatif Arka Plan',
  s3CardBg: 'Kart Rengi',
  s3EnvelopeTitle: 'Zarf Metinleri',
  s3RevealLine1: 'Açılış Satırı 1',
  s3RevealLine2: 'Açılış Satırı 2',
  s3EnvelopeCta: 'Açma Metni',
  s3FontsTitle: 'Yazı Tipleri',
  s3ArabicFont: 'Arapça Yazı Tipi',
  s3DisplayFont: 'Başlık Yazı Tipi',
  s4OrderTitle: 'Site Üzerinden Ödemeyi Tamamla',
  s4MostPopular: 'Popüler',
  s4PayInstapay: 'InstaPay ile Öde',
  s4PayVf: 'E-Cüzdan ile Öde',
  s4LinkTitleLocked: 'Kalıcı Davetiye Bağlantısı',
  s4LinkTitleUnlocked: 'Ödeme Onaylandı — Bağlantı Açık ✓',
  s4LockedBadge: 'Kilitli',
  s4UnlockedBadge: 'Açık',
  s4LockedHint: 'Bağlantınızı açmak için yukarıdan bir ödeme yöntemi seçin.',
  s4CopyLink: 'Davetiye Bağlantısını Kopyala',
  s4LinkCopied: 'Bağlantı kopyalandı!',
  edText: 'Metin',
  edScopeTheme: 'Tüm Tema',
  edScopeSingle: 'Sadece Bu Öğe',
  edThemeColor: 'Tema Rengi',
  edSingleColor: 'Öğe Rengi',
  edBgColor: 'Sayfa Arka Planı',
  edFont: 'Yazı Tipi',
  edReset: 'Sıfırla',
  edResetStyle: 'Stili Sıfırla',
  edAddItem: 'Ekle',
  edDelete: 'Sil',
  edHide: 'Gizle',
  edClickHint: 'Düzenlemek için tıklayın',
  edChooseIcon: 'İkon Seçin',
  edHarmonyPrompt: 'Önerilen uyumlu tema:',
  edHarmonyBtn: 'Uyumlu Temayı Tüm Davetiyeye Uygula',
  edSizePos: 'Boyut ve Konum (veya öğeyi sürükleyin)',
  edCustomColor: 'Özel renk',
  edCustomBg: 'Özel arka plan',
  edCustomSeal: 'Özel mühür rengi',
  changeCoverPill: 'Fotoğrafı Değiştir',
  revealEditHint: 'Açılış mesajını düzenlemek için karttaki satıra tıklayın',
  addScheduleEvent: '+ Program Öğesi Ekle',
  addBoxToSection: '+ Kart Ekle',
  addBox: '+ Kart Ekle',
  deleteSection: 'Bölümü Sil',
  photoModalTitle: 'Davetiye Fotoğrafını Değiştir',
  photoModalSub: 'Fotoğrafınızı yükleyin — kapak ve tüm önizlemeler otomatik güncellenir',
  photoDropCta: 'Yüklemek için tıklayın veya fotoğrafı sürükleyin',
  photoDropHint: 'JPG, PNG veya WEBP — yüksek çözünürlük önerilir',
  photoUsingDefault: 'Varsayılan fotoğraf kullanılıyor',
  doneBtn: 'Tamam',
  coStep1: '1. Ödemeyi Tamamlayın',
  coStep2: '2. Ödemeyi Onayla ve Bağlantıyı Aç',
  coInstaTitle: 'InstaPay ile Öde ve Onayla',
  coVfTitle: 'E-Cüzdan ile Öde ve Onayla',
  coOpenInsta: (p) => `InstaPay’i Aç (${p} EGP)`,
  coOpenVf: (p) => `Transferi Başlat (${p} EGP)`,
  coCopy: 'Kopyala',
  coCopied: 'Kopyalandı',
  coFullName: 'Ad Soyad',
  coContact: 'Telefon veya E-posta',
  coTxRef: 'Transfer Referans Numarası',
  coUploadReceipt: 'Dekont ekran görüntüsünü yükleyin (zorunlu)',
  coReceiptUploaded: '✓ Dekont yüklendi:',
  coConfirmBtn: (p) => `Ödemeyi Onayla ve Kilidi Aç (${p} EGP)`,
  coVerifying: 'Ödeme doğrulanıyor...',
  coErrName: 'Lütfen adınızı ve soyadınızı girin.',
  coErrContact: 'Lütfen telefon numaranızı veya e-postanızı girin.',
  coErrRef: 'Lütfen transfer referans numarasını girin.',
  coErrReceipt: 'Lütfen dekont görüntüsünü yükleyin.',
  coErrVerify: 'Ödeme doğrulanamadı. Bilgileri kontrol edip tekrar deneyin.',
  occasionLabels: {
    wedding: 'Düğün',
    engagement: 'Nişan',
    katb_ketab: 'Nikah Töreni',
    birthday: 'Doğum Günü',
    graduation: 'Mezuniyet',
    baby_shower: 'Bebek Kutlaması',
    custom: 'Özel Etkinlik',
  },
  pkgBasicName: 'Temel Paket',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Yalnızca tek dilde dijital davetiye',
    'Metin, renk, ikon, yazı tipi, fotoğraf ve bölümlerde tam düzenleme',
    'Geri sayım + Takvim + Haritada mekan konumu',
    'Davetiye bağlantısı',
  ],
  pkgVipFeatures: [
    'Tema renkli 3D zarf + balmumu mühür ve açılış animasyonu',
    'WhatsApp LCV katılım onay butonu',
    'Çift dil (2 dil) + Arapça/İngilizce müzik kütüphanesi veya ses yükleme',
    'Özel WhatsApp önizlemesi ve kişiselleştirilmiş ikon',
  ],
};

const IT: StudioDict = {
  ...EN,
  brandName: 'NASJ · نَسج.',
  studioTitle: 'NASJ · نَسج.',
  studioSubtitle: 'Clicca su qualsiasi testo o icona per modificare',
  siteLangLabel: 'Lingua del sito',
  tabEnvelope: 'Busta',
  tabReveal: 'Apertura',
  tabInside: 'Contenuto',
  undoLabel: 'Annulla (Ctrl+Z)',
  redoLabel: 'Ripristina (Ctrl+Y)',
  autoSavedLabel: 'Salvato ✓',
  resetTemplateBtn: 'Ripristina',
  photoZoomLabel: 'Zoom Foto',
  photoPosYLabel: 'Posizione Verticale',
  photoPosXLabel: 'Posizione Orizzontale',
  photoResetFrame: 'Ripristina inquadratura',
  photoLiveHint: 'Regola l’inquadratura per mantenere il titolo ben leggibile in alto',
  dressCodeColorLabel: 'Colore Dress Code',
  addColorSwatch: '+ Colore',
  s4Publishing: 'Generazione del link breve...',
  s4ShortLinkLabel: 'Il tuo link breve:',
  startHeroTitle: 'Crea il tuo momento con NASJ',
  startStep1Title: 'Scegli il Modello del tuo Invito',
  startStep1Sub: 'Personalizza testi, colori, busta, foto e musica in un attimo',
  startStep2Title: 'Scegli il Pacchetto',
  startStep2Sub: 'Piano Base: invito diretto in 1 lingua senza musica; VIP aggiunge busta 3D, musica, 2 lingue e RSVP',
  startCtaPrefix: 'Inizia a Personalizzare',
  startFooterNote: 'Personalizzazione gratuita — paghi solo per sbloccare il link finale',
  steps: ['1. Inizio', '2. Dettagli', '3. Design', '4. Ordine'],
  s1OccasionTitle: '1. Scegli l’Occasione',
  s1OccasionHint: 'Cambiare occasione aggiorna testi, foto di copertina e brano automaticamente.',
  s1InviteLangsTitle: '2. Lingua dell’Invito',
  s1SingleLang: '1 lingua',
  s1Bilingual: 'Bilingue (2)',
  s1AddLang: '+ Aggiungi lingua',
  s1NamesTitle: '3. Nomi e Monogramma',
  s1FirstName: 'Primo Nome',
  s1MainTitle: 'Nome / Titolo',
  s1SecondName: 'Secondo Nome',
  s1SealLeft: 'Iniziale (Sinistra)',
  s1SealRight: 'Iniziale (Destra)',
  s1SealSingle: 'Iniziale Sigillo',
  s2DateVenueTitle: 'Data e Luogo',
  s2EventDateLabel: 'Data e Ora',
  s2VenueName: 'Nome Location',
  s2MapsUrl: 'Link Google Maps',
  s2RsvpTitle: 'Numero WhatsApp RSVP',
  s2UpgradeVip: 'Passa a VIP',
  s2SectionsTitle: 'Mostra / Nascondi Sezioni',
  s2SectionLabels: {
    intro: 'Introduzione e Versetto',
    countdown: 'Conto alla rovescia',
    calendar: 'Calendario',
    schedule: 'Programma',
    venue: 'Luogo e Mappa',
    guidelines: 'Momenti Insieme',
    gratitude: 'Ringraziamenti',
  },
  s2CustomSections: 'Sezioni Personalizzate',
  s2AddSection: '+ Aggiungi sezione',
  s2Delete: 'Elimina',
  s2RestoreHidden: (n) => `Ripristina ${n} elemento/i nascosto/i`,
  s3ThemeTitle: 'Colore Tema e Busta',
  s3ThemeDesc: 'Sincronizza istantaneamente titoli, busta, schede e ornamenti',
  s3SealTitle: 'Colore Sigillo di Cera',
  s3SealDesc: 'Si armonizza con il tema o scegli un colore personalizzato',
  s3Auto: 'Auto',
  s3PhotoBoxTitle: 'Foto dell’Evento',
  s3PhotoBoxCta: 'Clicca qui per caricare la tua foto',
  s3PhotoBoxSub: 'Aggiorna copertina e anteprima del link automaticamente',
  s3PhotoChooseNew: 'Scegli Nuova Foto',
  s3ResetPhoto: 'Ripristina foto predefinita',
  s3SongTitle: 'Canzone dell’Invito',
  s3SongEnabled: 'Attiva',
  s3SongDefault: 'Predefinita',
  s3SongSearchPh: 'Cerca in arabo o inglese...',
  s3SongSearchBtn: 'Cerca',
  s3SongUploadCta: 'Oppure carica il tuo file audio (MP3 / M4A / WAV)',
  s3SongLiveHeading: 'Risultati in diretta:',
  s3SongLibHeading: 'Libreria Musicale:',
  s3SongActive: 'Attiva',
  s3SongPlay: 'Ascolta',
  s3SongSelect: 'Scegli',
  s3SongNoResults: 'Nessun risultato — prova un altro titolo o carica un file audio.',
  s3SongSearchErr: 'Ricerca non disponibile — scegli dalla libreria o carica un file.',
  s3SongCustomArtist: 'Audio personalizzato',
  songCats: { all: 'Tutti', ar: 'Arabo / Egiziano', birthday: 'Compleanno', graduation: 'Laurea', baby_shower: 'Nascita', en: 'Inglese' },
  s3BgTitle: 'Colori Sfondo e Schede',
  s3BgPrimary: 'Sfondo Principale',
  s3BgAlt: 'Sfondo Alternativo',
  s3CardBg: 'Colore Schede',
  s3EnvelopeTitle: 'Testi della Busta',
  s3RevealLine1: 'Riga 1 apertura',
  s3RevealLine2: 'Riga 2 (corsivo)',
  s3EnvelopeCta: 'Testo apertura',
  s3FontsTitle: 'Tipografia',
  s3ArabicFont: 'Font Arabo',
  s3DisplayFont: 'Font Titoli',
  s4OrderTitle: 'Completa il Pagamento sul Sito',
  s4MostPopular: 'Popolare',
  s4PayInstapay: 'Paga con InstaPay',
  s4PayVf: 'Paga con Portafoglio Elettronico',
  s4LinkTitleLocked: 'Link Permanente dell’Invito',
  s4LinkTitleUnlocked: 'Pagamento Confermato — Link Sbloccato ✓',
  s4LockedBadge: 'Bloccato',
  s4UnlockedBadge: 'Sbloccato',
  s4LockedHint: 'Seleziona un metodo di pagamento sopra per inviare la ricevuta e sbloccare il tuo link.',
  s4CopyLink: 'Copia Link Invito',
  s4LinkCopied: 'Link copiato!',
  edText: 'Testo',
  edScopeTheme: 'Tutto il Tema',
  edScopeSingle: 'Solo Questo Elemento',
  edThemeColor: 'Colore Tema',
  edSingleColor: 'Colore Elemento',
  edBgColor: 'Sfondo Pagina',
  edFont: 'Font',
  edReset: 'Ripristina',
  edResetStyle: 'Rimuovi stile',
  edAddItem: 'Aggiungi',
  edDelete: 'Elimina',
  edHide: 'Nascondi',
  edClickHint: 'Clicca per modificare',
  edChooseIcon: 'Scegli un’Icona',
  edHarmonyPrompt: 'Tema armonioso suggerito:',
  edHarmonyBtn: 'Applica il tema armonioso al resto',
  edSizePos: 'Dimensione e Posizione (o trascina l’elemento)',
  edCustomColor: 'Colore personalizzato',
  edCustomBg: 'Sfondo personalizzato',
  edCustomSeal: 'Colore sigillo personalizzato',
  changeCoverPill: 'Cambia Foto',
  revealEditHint: 'Clicca su una riga per modificare il messaggio di apertura',
  addScheduleEvent: '+ Aggiungi Evento',
  addBoxToSection: '+ Aggiungi Scheda',
  addBox: '+ Aggiungi Scheda',
  deleteSection: 'Elimina Sezione',
  photoModalTitle: 'Cambia Foto dell’Invito',
  photoModalSub: 'Carica la tua foto — aggiorna copertina e anteprime automaticamente',
  photoDropCta: 'Clicca qui o trascina la tua foto',
  photoDropHint: 'JPG, PNG o WEBP — alta risoluzione consigliata',
  photoUsingDefault: 'Foto predefinita in uso',
  doneBtn: 'Fatto',
  coStep1: '1. Completa il Pagamento',
  coStep2: '2. Conferma e Sblocca il Link',
  coInstaTitle: 'Paga con InstaPay',
  coVfTitle: 'Paga con Portafoglio Elettronico',
  coOpenInsta: (p) => `Apri InstaPay (${p} EGP)`,
  coOpenVf: (p) => `Avvia trasferimento (${p} EGP)`,
  coCopy: 'Copia',
  coCopied: 'Copiato',
  coFullName: 'Nome completo',
  coContact: 'Telefono o Email',
  coTxRef: 'Numero riferimento trasferimento',
  coUploadReceipt: 'Carica screenshot ricevuta (obbligatorio)',
  coReceiptUploaded: '✓ Ricevuta allegata:',
  coConfirmBtn: (p) => `Conferma e Sblocca Link (${p} EGP)`,
  coVerifying: 'Verifica pagamento...',
  coErrName: 'Inserisci il tuo nome completo.',
  coErrContact: 'Inserisci telefono o email.',
  coErrRef: 'Inserisci il numero di riferimento.',
  coErrReceipt: 'Carica lo screenshot della ricevuta.',
  coErrVerify: 'Impossibile verificare il pagamento. Controlla i dati e riprova.',
  occasionLabels: {
    wedding: 'Matrimonio',
    engagement: 'Fidanzamento',
    katb_ketab: 'Cerimonia Nuziale',
    birthday: 'Compleanno',
    graduation: 'Laurea',
    baby_shower: 'Nascita / Baby Shower',
    custom: 'Evento Speciale',
  },
  pkgBasicName: 'Piano Base',
  pkgVipName: 'VIP',
  pkgBasicFeatures: [
    'Invito digitale in 1 sola lingua',
    'Modifica completa di testi, colori, icone, font, foto e sezioni',
    'Conto alla rovescia + Calendario + Posizione sulla mappa',
    'Link dell’invito',
  ],
  pkgVipFeatures: [
    'Busta 3D coordinata al tema + sigillo di cera e animazione',
    'Pulsante conferma presenza WhatsApp (RSVP)',
    'Bilingue (2 lingue) + libreria musicale o caricamento audio',
    'Anteprima WhatsApp e icona personalizzata',
  ],
};

const DICTS: Record<StudioLangCode, StudioDict> = {
  ar: AR,
  en: EN,
  fr: FR,
  de: DE,
  es: ES,
  tr: TR,
  it: IT,
};

const STORAGE_KEY = 'studio-ui-lang-v1';

function detectDeviceLanguage(): StudioLangCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as StudioLangCode | null;
    if (saved && saved in DICTS) return saved;
  } catch {
    /* ignore */
  }
  if (typeof navigator !== 'undefined') {
    const candidates = [...(navigator.languages || []), navigator.language].filter(Boolean);
    for (const raw of candidates) {
      const base = raw.toLowerCase().split('-')[0] as StudioLangCode;
      if (base in DICTS) return base;
    }
  }
  return 'ar';
}

interface StudioLangCtx {
  studioLang: StudioLangCode;
  setStudioLang: (code: StudioLangCode) => void;
  studioDir: 'rtl' | 'ltr';
  st: StudioDict;
}

const StudioLangContext = createContext<StudioLangCtx | null>(null);

export function StudioLangProvider({ children }: { children: ReactNode }) {
  const [studioLang, setStudioLangState] = useState<StudioLangCode>(() => detectDeviceLanguage());

  const setStudioLang = (code: StudioLangCode) => {
    setStudioLangState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, studioLang);
    } catch {
      /* ignore */
    }
  }, [studioLang]);

  const value = useMemo<StudioLangCtx>(() => {
    const info = STUDIO_LANGUAGES.find((l) => l.code === studioLang) ?? STUDIO_LANGUAGES[0];
    return {
      studioLang,
      setStudioLang,
      studioDir: info.dir,
      st: DICTS[studioLang] ?? EN,
    };
  }, [studioLang]);

  return <StudioLangContext.Provider value={value}>{children}</StudioLangContext.Provider>;
}

export function useStudioLang() {
  const ctx = useContext(StudioLangContext);
  if (!ctx) throw new Error('useStudioLang must be used inside <StudioLangProvider>');
  return ctx;
}
