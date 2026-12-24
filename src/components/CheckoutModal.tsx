import { useEffect, useState } from 'react';
import { submitOrderForReview, uploadMediaToCloud } from '../lib/cloudBackend';
import { setOrderReviewStatus, type PaymentMethodId } from '../lib/paymentGate';
import { useStudioLang } from '../studioI18n';
import { PAYMENT_BRANDS, PaymentMethodIcon } from './PaymentBrand';
import {
  getVodafoneCashUssd,
  SELLER_INSTAPAY,
  SELLER_INSTAPAY_LINK,
  SELLER_VODAFONE_CASH,
  type PricingPackage,
} from '../lib/catalog';

interface CheckoutModalProps {
  open: boolean;
  method: PaymentMethodId;
  pkg: PricingPackage;
  orderId: string;
  onClose: () => void;
  onSubmittedForReview: () => void;
}

/**
 * Compresses large phone screenshots/photos (> 1400px or > 500KB) cleanly into a crisp
 * JPEG before uploading to Supabase Storage & forwarding to Telegram.
 */
async function compressReceiptImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= 450 * 1024) return file;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) return resolve(file);
            const cleanName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
            resolve(new File([blob], cleanName, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.84,
        );
      };
      img.onerror = () => resolve(file);
      if (typeof reader.result === 'string') img.src = reader.result;
      else resolve(file);
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

/**
 * Brand-Matched Direct-Transfer Checkout Modal for NASJ (InstaPay & E-Wallet):
 * Every primary surface, badge, logo, transfer button, copy accent, and submit CTA inside this modal
 * matches the EXACT color & logo of the outer payment button (`PAYMENT_BRANDS[method]`).
 */
export function CheckoutModal({
  open,
  method,
  pkg,
  orderId,
  onClose,
  onSubmittedForReview,
}: CheckoutModalProps) {
  const { studioDir, st } = useStudioLang();

  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [txRef, setTxRef] = useState('');
  const [receiptFileObj, setReceiptFileObj] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string>('');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!receiptFileObj) {
      setReceiptPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(receiptFileObj);
    setReceiptPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receiptFileObj]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const isInsta = method === 'instapay';
  const isVf = method === 'vodafone_cash';
  const brand = PAYMENT_BRANDS[method];
  const badgeLabel = isInsta ? st.coInstaBadge : st.coVfBadge;
  const title = isInsta ? st.coInstaTitle : st.coVfTitle;
  const pkgName = pkg.id === 'basic' ? st.pkgBasicName : st.pkgVipName;

  const handleCopyDestination = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError(st.coErrName);
      return;
    }
    if (customerContact.trim().length < 6) {
      setError(st.coErrContact);
      return;
    }
    if (txRef.trim().length < 4) {
      setError(st.coErrRef);
      return;
    }
    if (!receiptFileObj) {
      setError(st.coErrReceipt);
      return;
    }

    setSubmitting(true);
    const optimizedReceipt = await compressReceiptImage(receiptFileObj);
    const uploadedReceiptUrl = await uploadMediaToCloud(optimizedReceipt, 'receipts', orderId);
    if (!uploadedReceiptUrl) {
      setSubmitting(false);
      setError(st.coErrVerify);
      return;
    }

    const result = await submitOrderForReview({
      orderId,
      method,
      amountEgp: pkg.priceEgp,
      planId: pkg.id,
      customerName: customerName.trim(),
      customerContact: customerContact.trim(),
      transactionRef: txRef.trim().toUpperCase(),
      hasReceiptImage: true,
      receiptUrl: uploadedReceiptUrl,
    });
    setSubmitting(false);

    if (result.ok) {
      setOrderReviewStatus(orderId, 'pending_review');
      onSubmittedForReview();
      onClose();
    } else {
      setError(result.error || st.coErrVerify);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#D9C7B0] bg-white px-3 py-2 text-xs text-[#182437] focus:outline-none focus:ring-2 transition';

  return (
    <div
      dir={studioDir}
      className="fixed inset-0 z-[170] bg-[#182437]/55 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 py-4 sm:py-6 overflow-y-auto nasj-fade-enter"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full max-w-md rounded-3xl bg-[#FFFDF9] shadow-2xl overflow-hidden font-sans nasj-screen-enter ${
          studioDir === 'rtl' ? 'text-right' : 'text-left'
        }`}
        style={{ border: `2px solid ${brand.color}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brand-Colored Header Matching the Outer Payment Button */}
        <div
          className="px-5 sm:px-6 py-4 flex items-start justify-between gap-3 text-white"
          style={{ backgroundColor: brand.color }}
        >
          <div className="flex items-start gap-3 min-w-0">
            <PaymentMethodIcon method={method} className="w-9 h-9 shrink-0 mt-0.5" />
            <div className="space-y-0.5 min-w-0">
              <span className="inline-block rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-bold text-white">
                {badgeLabel}
              </span>
              <h3 className="text-base font-bold text-white leading-snug">{title}</h3>
              <p className="text-xs text-white/90">
                <bdi>{pkgName}</bdi> —{' '}
                <strong className="text-white">
                  {pkg.priceEgp} {st.s4Currency}
                </strong>{' '}
                · <span dir="ltr">{orderId}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              if (!submitting) onClose();
            }}
            aria-label="Close"
            className="nasj-pressable w-8 h-8 rounded-full text-sm font-bold text-white bg-white/18 hover:bg-white/28 cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ×
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* Step 1: Brand-Tinted Transfer Card */}
          <div
            className="rounded-2xl p-3.5 space-y-2.5"
            style={{ backgroundColor: brand.tintBg, border: `1px solid ${brand.tintBorder}` }}
          >
            <p className="text-xs font-bold" style={{ color: brand.color }}>
              {st.coStep1}
            </p>

            {isInsta && (
              <div className="space-y-2">
                <a
                  href={SELLER_INSTAPAY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nasj-pressable nasj-pay-btn w-full inline-flex items-center justify-center gap-2 rounded-full text-white py-2.5 px-4 text-xs font-bold hover:brightness-110 transition shadow-sm"
                  style={{ backgroundColor: brand.color }}
                >
                  <PaymentMethodIcon method="instapay" className="w-5 h-5 shrink-0" />
                  <span>{st.coOpenInsta(pkg.priceEgp)}</span>
                </a>
                <div
                  className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2"
                  style={{ border: `1px solid ${brand.tintBorder}` }}
                  dir="ltr"
                >
                  <code className="text-[11px] font-bold text-[#182437] truncate">{SELLER_INSTAPAY}</code>
                  <button
                    type="button"
                    onClick={() => void handleCopyDestination(SELLER_INSTAPAY)}
                    className="nasj-pressable shrink-0 rounded-full px-3 py-1 text-[11px] font-bold text-white cursor-pointer hover:brightness-110 transition"
                    style={{ backgroundColor: brand.color }}
                  >
                    {copiedAccount ? st.coCopied : st.coCopy}
                  </button>
                </div>
              </div>
            )}

            {isVf && (
              <div className="space-y-2">
                <a
                  href={getVodafoneCashUssd(pkg.priceEgp)}
                  className="nasj-pressable nasj-pay-btn w-full inline-flex items-center justify-center gap-2 rounded-full text-white py-2.5 px-4 text-xs font-bold hover:brightness-110 transition shadow-sm"
                  style={{ backgroundColor: brand.color }}
                >
                  <PaymentMethodIcon method="vodafone_cash" className="w-5 h-5 shrink-0" />
                  <span>{st.coOpenVf(pkg.priceEgp)}</span>
                </a>
                <div
                  className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2"
                  style={{ border: `1px solid ${brand.tintBorder}` }}
                  dir="ltr"
                >
                  <code className="text-[11px] font-bold text-[#182437]">{SELLER_VODAFONE_CASH}</code>
                  <button
                    type="button"
                    onClick={() => void handleCopyDestination(SELLER_VODAFONE_CASH)}
                    className="nasj-pressable shrink-0 rounded-full px-3 py-1 text-[11px] font-bold text-white cursor-pointer hover:brightness-110 transition"
                    style={{ backgroundColor: brand.color }}
                  >
                    {copiedAccount ? st.coCopied : st.coCopy}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Receipt & Order Confirmation Form */}
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
            <p className="text-xs font-bold" style={{ color: brand.color }}>
              {st.coStep2}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#455064] mb-1">{st.coFullName}</label>
                <input
                  type="text"
                  required
                  className={inputCls}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#455064] mb-1">{st.coContact}</label>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  dir="ltr"
                  className={inputCls}
                  placeholder="010XXXXXXXX"
                  value={customerContact}
                  onChange={(e) => setCustomerContact(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#455064] mb-1">{st.coTxRef}</label>
              <input
                type="text"
                required
                dir="ltr"
                className={`${inputCls} font-mono`}
                placeholder="REF / 123456789"
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
              />
            </div>

            <label
              className="block rounded-2xl border border-dashed p-3 text-center cursor-pointer transition"
              style={{
                borderColor: receiptFileObj ? brand.color : brand.tintBorder,
                backgroundColor: brand.tintBg,
              }}
            >
              {receiptPreviewUrl && (
                <div className="mb-2 flex justify-center">
                  <img
                    src={receiptPreviewUrl}
                    alt=""
                    className="h-20 max-w-full rounded-xl object-contain border bg-white/90 p-0.5 shadow-xs"
                    style={{ borderColor: brand.tintBorder }}
                  />
                </div>
              )}
              <span className="block text-xs font-bold truncate" style={{ color: brand.color }}>
                {receiptFileObj ? `${st.coReceiptUploaded} ${receiptFileObj.name}` : st.coUploadReceipt}
              </span>
              <span className="block text-[10px] text-[#5A6475] mt-0.5">PNG / JPG / WEBP</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setReceiptFileObj(e.target.files?.[0] || null)}
              />
            </label>

            <p className="text-[10.5px] text-[#5A6475] leading-relaxed">{st.coReviewNote}</p>

            {error && <p className="text-[11px] font-semibold text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              className="nasj-pressable nasj-pay-btn w-full inline-flex items-center justify-center gap-2 rounded-full py-3 px-5 text-xs sm:text-[13px] font-bold text-white shadow-md hover:brightness-110 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: brand.color }}
            >
              {submitting ? (
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin shrink-0"
                />
              ) : (
                <PaymentMethodIcon method={method} className="w-5 h-5 shrink-0" />
              )}
              <span>{submitting ? st.coVerifying : st.coConfirmBtn(pkg.priceEgp)}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
