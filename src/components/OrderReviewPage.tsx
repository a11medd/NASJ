import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLang } from '../i18n';
import { checkOrderReviewStatus, publishInvitation } from '../lib/cloudBackend';
import {
  getOrCreateOrderId,
  getOrderReviewStatus,
  isOrderPaid,
  markOrderPaid,
  setOrderReviewStatus,
  type OrderReviewStatus,
  type PaymentMethodId,
} from '../lib/paymentGate';
import { applyPlanTransition } from '../lib/planTransition';
import {
  encodeLiveConfig,
  getLoc,
  getOccasionCoverImage,
  useLiveConfig,
  type PlanTier,
} from '../liveConfig';
import { STUDIO_LANGUAGES, useStudioLang, type StudioLangCode } from '../studioI18n';
import { BrandLogo } from './BrandLogo';
import { CheckoutModal } from './CheckoutModal';
import { InvitationCard } from './InvitationCard';
import { EWalletLogo, InstaPayLogo, PAYMENT_BRANDS } from './PaymentBrand';
import {
  Countdown,
  CustomSections,
  Footer,
  Gratitude,
  Guidelines,
  SaveTheDate,
  Schedule,
  Venue,
} from './Sections';
import { PRICING_PACKAGES, TEMPLATE_DEMOS } from '../lib/catalog';
import { IPhoneMockup, NasjButton } from './ui/NasjPrimitives';

interface OrderReviewPageProps {
  onBackToStudio: () => void;
  onBackToHome: () => void;
  onPlanChange: (plan: PlanTier) => void;
  paidVersion: number;
  onPaymentVerified: () => void;
}

/**
 * Dedicated Full-Page Order Review, Live In-Page Preview, Branded Checkout & Link Delivery Page.
 * Completely separate from the customization studio sidebar so customers review calmly before paying.
 */
export function OrderReviewPage({
  onBackToStudio,
  onBackToHome,
  onPlanChange,
  paidVersion,
  onPaymentVerified,
}: OrderReviewPageProps) {
  const { config, setConfig, setIsPreviewMode } = useLiveConfig();
  const { lang, dir } = useLang();
  const { studioLang, setStudioLang, studioDir, st } = useStudioLang();
  const isAr = studioLang === 'ar';

  const [orderId] = useState<string>(() => getOrCreateOrderId());
  const [checkoutMethod, setCheckoutMethod] = useState<PaymentMethodId | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string>('');
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);
  const [inPagePreviewOpen, setInPagePreviewOpen] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<OrderReviewStatus>(() => getOrderReviewStatus(orderId));
  const [checkingReview, setCheckingReview] = useState(false);

  const paid = useMemo(
    () => reviewStatus === 'approved' || isOrderPaid(orderId),
    [orderId, paidVersion, reviewStatus],
  );

  // Clean edit highlights while inside the dedicated in-page preview modal + Escape to close
  useEffect(() => {
    setIsPreviewMode(inPagePreviewOpen);
    if (!inPagePreviewOpen) return () => setIsPreviewMode(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInPagePreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setIsPreviewMode(false);
    };
  }, [inPagePreviewOpen, setIsPreviewMode]);

  const handlePlanSelect = (targetPlan: PlanTier) => {
    setConfig((prev) => applyPlanTransition(prev, targetPlan));
    onPlanChange(targetPlan);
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

  const refreshReviewStatus = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setCheckingReview(true);
      const res = await checkOrderReviewStatus(orderId);
      if (showSpinner) setCheckingReview(false);
      if (!res.ok) return;

      if (res.approved || res.status === 'approved') {
        markOrderPaid(orderId);
        setReviewStatus('approved');
        onPaymentVerified();
        void getOrPublishShareUrl();
      } else if (res.status === 'rejected') {
        setOrderReviewStatus(orderId, 'rejected');
        setReviewStatus('rejected');
      } else if (res.status === 'pending_review') {
        setOrderReviewStatus(orderId, 'pending_review');
        setReviewStatus('pending_review');
      }
    },
    [getOrPublishShareUrl, onPaymentVerified, orderId],
  );

  useEffect(() => {
    if (reviewStatus !== 'pending_review') return;
    void refreshReviewStatus(false);
    const timer = window.setInterval(() => {
      void refreshReviewStatus(false);
    }, 4000);
    const onFocus = () => void refreshReviewStatus(false);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [reviewStatus, refreshReviewStatus]);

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

  const handleShareLink = async () => {
    if (!paid) return;
    const url = await getOrPublishShareUrl();
    const coupleNames = config.showCoupleAmpersand
      ? `${getLoc(config.groom, lang)} & ${getLoc(config.bride, lang)}`
      : getLoc(config.groom, lang);
    const shareTitle = `${coupleNames} · ${getLoc(config.inviteTitle, lang)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareTitle, url });
        setSharedNotice(true);
        window.setTimeout(() => setSharedNotice(false), 2400);
        return;
      } catch {
        /* fallback to WhatsApp share */
      }
    }
    const waText = encodeURIComponent(`${shareTitle}\n${url}`);
    window.open(`https://wa.me/?text=${waText}`, '_blank', 'noopener,noreferrer');
    setSharedNotice(true);
    window.setTimeout(() => setSharedNotice(false), 2400);
  };

  const handleOpenUnlockedLink = async () => {
    if (!paid) return;
    const url = await getOrPublishShareUrl();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const selectedPkg = PRICING_PACKAGES.find((p) => p.id === config.plan) || PRICING_PACKAGES[1];
  const selectedPkgName = config.plan === 'basic' ? st.pkgBasicName : st.pkgVipName;
  const selectedPkgFeats = config.plan === 'basic' ? st.pkgBasicFeatures : st.pkgVipFeatures;
  const matchedTemplate =
    TEMPLATE_DEMOS.find((t) => t.occasion === config.occasion) || TEMPLATE_DEMOS[0];
  const activeCoverPhoto = config.portraitUrl || getOccasionCoverImage(config.occasion);
  const liveNamesLabel = config.showCoupleAmpersand
    ? `${getLoc(config.groom, lang)} & ${getLoc(config.bride, lang)}`
    : getLoc(config.groom, lang);

  return (
    <div
      dir={studioDir}
      className="min-h-screen flex flex-col font-sans"
      style={{ backgroundColor: '#F8F4EC', color: '#182437' }}
    >
      {/* Dedicated Top Masthead */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md"
        style={{ backgroundColor: 'rgba(248, 244, 236, 0.95)', borderBottom: '1px solid #DFD3C3' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" tone="dark" onClick={onBackToHome} title={st.homeBtnLabel} />
            <span aria-hidden="true" className="hidden sm:inline-block w-[1px] h-5 bg-[#DFD3C3]" />
            <NasjButton variant="secondary" size="sm" onClick={onBackToStudio}>
              {st.backToEditBtn}
            </NasjButton>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="hidden sm:inline-block rounded-full bg-[#FFFDF9] border border-[#DFD3C3] px-3 py-1 text-[11px] font-bold text-[#182437]"
              dir="ltr"
            >
              {orderId}
            </span>
            <select
              aria-label={st.siteLangLabel}
              value={studioLang}
              onChange={(e) => setStudioLang(e.target.value as StudioLangCode)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none"
              style={{ backgroundColor: '#FFFDF9', border: '1px solid #D9C7B0', color: '#182437' }}
            >
              {STUDIO_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main 2-Column Editorial Order Review & Checkout Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-7 space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#182437]"
            style={{ fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif" }}
          >
            {st.reviewTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#5A6475]">{st.reviewSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-7 items-start">
          {/* Column 1: Live iPhone Preview Stage + In-Page Full Preview Trigger */}
          <section
            className="rounded-3xl border border-[#DFD3C3] overflow-hidden bg-[#FFFDF9] flex flex-col"
          >
            <div className="p-7 sm:p-8 flex items-center justify-center" style={{ backgroundColor: '#F3EDE3' }}>
              <IPhoneMockup
                template={{
                  ...matchedTemplate,
                  primary: config.theme.primary,
                  bg: config.theme.bg,
                  surfaceAlt: config.theme.surfaceAlt,
                }}
                lang={lang as StudioLangCode}
                size="large"
                customPhotoUrl={activeCoverPhoto}
                customKicker={getLoc(config.inviteTitle, lang)}
                customNames={liveNamesLabel}
                customDate={getLoc(config.displayDate, lang)}
                customVenue={getLoc(config.venueName, lang)}
              />
            </div>

            <div className="p-5 space-y-3 border-t border-[#E6DCD0]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6475]">{st.reviewTemplateLabel}</span>
                <span className="font-bold text-[#182437]">{matchedTemplate.names[studioLang]}</span>
              </div>
              <NasjButton
                variant="secondary"
                size="md"
                fullWidth
                onClick={() => setInPagePreviewOpen(true)}
              >
                {st.reviewPreviewFullBtn}
              </NasjButton>
            </div>
          </section>

          {/* Column 2: Package Summary + Branded Payment Buttons + Unlocked Link Card */}
          <div className="space-y-5">
            {/* Package & Total Price Summary */}
            <section className="rounded-3xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#E6DCD0]">
                <div>
                  <span className="text-[11px] font-semibold text-[#5A6475]">{st.reviewPlanLabel}</span>
                  <h2
                    className="text-xl font-bold text-[#182437] mt-0.5"
                    style={{ fontFamily: isAr ? "'Amiri', serif" : "'Cormorant Garamond', Georgia, serif" }}
                  >
                    {selectedPkgName}
                  </h2>
                </div>

                {!paid && reviewStatus !== 'pending_review' && (
                  <div className="flex items-center gap-2.5">
                    <NasjButton
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePlanSelect(config.plan === 'basic' ? 'vip' : 'basic')}
                    >
                      {st.reviewSwitchPlan}
                    </NasjButton>
                  </div>
                )}
              </div>

              <ul className="space-y-2 text-xs sm:text-[13px] text-[#2E3A4D]">
                {selectedPkgFeats.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-bold text-[#C45116] shrink-0 mt-0.5">✓</span>
                    <span className="leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#E6DCD0] flex items-center justify-between">
                <span className="text-sm font-bold text-[#182437]">{st.reviewTotalLabel}</span>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#182437]">
                    {selectedPkg.priceEgp}
                  </span>
                  <span className="text-xs font-bold mx-1 text-[#168E4E]">{st.s4Currency}</span>
                </div>
              </div>
            </section>

            {/* Branded Payment Section (NO Price Inside Buttons — Official Color + Logo + "أكمل الدفع عبر ...") */}
            <section className="rounded-3xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#182437]">{st.s4OrderTitle}</h2>
                <span className="sm:hidden rounded-full bg-[#F8F4EC] border border-[#DFD3C3] px-2.5 py-0.5 text-[10px] font-bold text-[#182437]" dir="ltr">
                  {orderId}
                </span>
              </div>

              {reviewStatus === 'pending_review' && (
                <div className="rounded-2xl border border-[#F28C45]/60 bg-[#F8F4EC] px-4 py-3.5 text-xs space-y-2.5">
                  <p className="font-bold text-[#182437]">{st.s4ReviewPendingTitle}</p>
                  <p className="text-[#455064] leading-relaxed">{st.s4ReviewPendingBody}</p>
                  <NasjButton
                    variant="primary"
                    size="sm"
                    loading={checkingReview}
                    onClick={() => void refreshReviewStatus(true)}
                  >
                    {checkingReview ? st.s4ReviewChecking : st.s4ReviewRecheckBtn}
                  </NasjButton>
                </div>
              )}

              {reviewStatus === 'rejected' && (
                <div className="rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs space-y-1">
                  <p className="font-bold text-red-900">{st.s4ReviewRejectedTitle}</p>
                  <p className="text-red-800 leading-relaxed">{st.s4ReviewRejectedBody}</p>
                </div>
              )}

              {reviewStatus === 'approved' && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-bold text-emerald-900">
                  {st.s4ReviewApprovedToast}
                </div>
              )}

              {!paid && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* InstaPay Branded Payment Button (Official InstaPay Purple + Logo + No Price) */}
                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('instapay')}
                    className="nasj-pressable nasj-pay-btn w-full inline-flex items-center justify-center gap-2.5 rounded-full px-5 py-3.5 text-xs sm:text-[13px] font-bold text-white shadow-sm hover:brightness-110 cursor-pointer transition"
                    style={{ backgroundColor: PAYMENT_BRANDS.instapay.color }}
                  >
                    <InstaPayLogo className="w-6 h-6 shrink-0" />
                    <span>{st.s4PayInstapay}</span>
                  </button>

                  {/* E-Wallet Branded Payment Button (Matching Emerald Teal + Wallet Logo + No Price) */}
                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('vodafone_cash')}
                    className="nasj-pressable nasj-pay-btn w-full inline-flex items-center justify-center gap-2.5 rounded-full px-5 py-3.5 text-xs sm:text-[13px] font-bold text-white shadow-sm hover:brightness-110 cursor-pointer transition"
                    style={{ backgroundColor: PAYMENT_BRANDS.vodafone_cash.color }}
                  >
                    <EWalletLogo className="w-6 h-6 shrink-0" />
                    <span>{st.s4PayVf}</span>
                  </button>
                </div>
              )}
            </section>

            {/* Post-Payment Shareable Link Card */}
            <section className="rounded-3xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#182437]">
                  {paid ? st.s4LinkTitleUnlocked : st.s4LinkTitleLocked}
                </h2>
                <span
                  className="rounded-full px-3 py-0.5 text-[10.5px] font-bold"
                  style={
                    paid
                      ? { backgroundColor: '#DCFCE7', color: '#166534' }
                      : { backgroundColor: 'rgba(196, 81, 22, 0.1)', color: '#C45116' }
                  }
                >
                  {paid ? st.s4UnlockedBadge : st.s4LockedBadge}
                </span>
              </div>

              {!paid ? (
                <div className="rounded-2xl bg-[#F8F4EC] border border-[#E6DCD0] px-4 py-3 flex items-center justify-between gap-3 text-[#5A6475]">
                  <span className="text-xs leading-relaxed">{st.s4LockedHint}</span>
                  <svg className="w-4 h-4 shrink-0 text-[#C45116]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
              ) : (
                <div className="space-y-3">
                  {publishedUrl && (
                    <div className="rounded-2xl bg-[#F8F4EC] border border-[#D9C7B0] px-3.5 py-2.5 text-xs" dir="ltr">
                      <span className="block text-[10px] text-[#5A6475] font-semibold mb-0.5">{st.s4ShortLinkLabel}</span>
                      <code className="block truncate font-mono font-bold text-[#182437]">{publishedUrl}</code>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center gap-2.5">
                    <NasjButton
                      variant="primary"
                      size="md"
                      fullWidth
                      loading={publishing}
                      onClick={() => void handleCopyShareLink()}
                    >
                      {publishing ? st.s4Publishing : copied ? st.s4LinkCopied : st.s4CopyLink}
                    </NasjButton>
                    <NasjButton
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto shrink-0"
                      disabled={publishing}
                      onClick={() => void handleShareLink()}
                    >
                      {sharedNotice ? st.s4ShareSuccess : st.s4ShareLink}
                    </NasjButton>
                    <NasjButton
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto shrink-0"
                      disabled={publishing}
                      onClick={() => void handleOpenUnlockedLink()}
                    >
                      {st.s4PreviewLink}
                    </NasjButton>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* In-Page Full Live Invitation Preview Modal (Stays RIGHT INSIDE OrderReviewPage!) */}
      {inPagePreviewOpen && (
        <div
          dir={studioDir}
          className="fixed inset-0 z-[165] bg-[#182437]/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 nasj-fade-enter"
          onClick={() => setInPagePreviewOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={st.reviewPreviewFullBtn}
            className="w-full max-w-2xl h-[92vh] rounded-3xl overflow-hidden bg-white border border-[#D9C7B0] shadow-2xl flex flex-col nasj-screen-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 py-3 flex items-center justify-between gap-3 shrink-0"
              style={{ backgroundColor: '#F8F4EC', borderBottom: '1px solid #DFD3C3' }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#C45116] shrink-0" />
                <span className="text-xs font-bold text-[#182437] truncate">
                  {st.reviewPreviewFullBtn} — {liveNamesLabel}
                </span>
              </div>
              <NasjButton variant="primary" size="sm" onClick={() => setInPagePreviewOpen(false)}>
                {st.closePreviewBtn}
              </NasjButton>
            </div>

            <div dir={dir} className="flex-1 overflow-y-auto bg-white">
              <main className="page is-visible">
                <div className="hero-page-wrapper">
                  <InvitationCard />
                </div>
                <Countdown />
                <SaveTheDate />
                <Schedule />
                <Venue />
                <Guidelines />
                <CustomSections />
                <Gratitude />
                <Footer />
              </main>
            </div>
          </div>
        </div>
      )}

      {checkoutMethod && (
        <CheckoutModal
          open
          method={checkoutMethod}
          pkg={selectedPkg}
          orderId={orderId}
          onClose={() => setCheckoutMethod(null)}
          onSubmittedForReview={() => {
            setReviewStatus('pending_review');
          }}
        />
      )}
    </div>
  );
}
