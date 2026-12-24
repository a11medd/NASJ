import { useState } from 'react';
import { submitOrderForReview, uploadMediaToCloud } from '../lib/cloudBackend';
import { setOrderReviewStatus, type PaymentMethodId } from '../lib/paymentGate';
import { useStudioLang } from '../studioI18n';
import {
  getVodafoneCashUssd,
  SELLER_INSTAPAY,
  SELLER_INSTAPAY_LINK,
  SELLER_VODAFONE_CASH,
  type PricingPackage,
} from './StorefrontModal';

interface CheckoutModalProps {
  open: boolean;
  method: PaymentMethodId;
  pkg: PricingPackage;
  orderId: string;
  onClose: () => void;
  onSubmittedForReview: () => void;
}

/**
 * Direct-Transfer Checkout Modal for NASJ (InstaPay & Vodafone Cash):
 * 1. Displays direct transfer destination to merchant's real account
 * 2. Uploads customer's receipt screenshot to Supabase Storage (`nasj-media/receipts/`)
 * 3. Submits order to `order-review` Edge Function as `pending_review` and triggers instant
 *    Telegram notification with receipt photo + 1-tap Approve/Reject buttons.
 * 4. Link stays strictly LOCKED until the admin approves in Telegram.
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
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const isInsta = method === 'instapay';
  const isVf = method === 'vodafone_cash';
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
    const uploadedReceiptUrl = await uploadMediaToCloud(receiptFileObj, 'receipts', orderId);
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
    'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#182437]/20';

  return (
    <div
      dir={studioDir}
      className="fixed inset-0 z-[170] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#D9C7B0] p-5 sm:p-6 font-sans space-y-4 ${
          studioDir === 'rtl' ? 'text-right' : 'text-left'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#D9C7B0]/60 pb-3">
          <div>
            <span className="inline-block rounded-full bg-[#F8F4EC] border border-[#D9C7B0] text-[#182437] px-2.5 py-0.5 text-[10px] font-bold mb-1">
              {st.coBadge}
            </span>
            <h3 className="text-base font-bold text-[#182437]">{title}</h3>
            <p className="text-xs text-[#5A6475] mt-0.5">
              {pkgName} —{' '}
              <strong className="text-[#182437]">
                {pkg.priceEgp} {st.s4Currency}
              </strong>{' '}
              · <span dir="ltr">{orderId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-2.5 py-1 text-sm font-bold text-[#5A6475] hover:bg-[#F8F4EC] cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="rounded-2xl bg-[#F8F4EC] border border-[#D9C7B0] p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-[#182437]">{st.coStep1}</p>

          {isInsta && (
            <div className="space-y-2">
              <a
                href={SELLER_INSTAPAY_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center rounded-xl bg-purple-700 text-white py-2.5 text-xs font-bold hover:bg-purple-800 shadow-xs"
              >
                {st.coOpenInsta(pkg.priceEgp)}
              </a>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-stone-200 px-3 py-2" dir="ltr">
                <code className="text-[11px] font-bold text-stone-800 truncate">{SELLER_INSTAPAY}</code>
                <button
                  type="button"
                  onClick={() => void handleCopyDestination(SELLER_INSTAPAY)}
                  className="rounded-lg bg-purple-100 text-purple-900 px-2.5 py-1 text-[10px] font-bold cursor-pointer hover:bg-purple-200"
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
                className="w-full block text-center rounded-xl bg-red-600 text-white py-2.5 text-xs font-bold hover:bg-red-700 shadow-xs"
              >
                {st.coOpenVf(pkg.priceEgp)}
              </a>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-stone-200 px-3 py-2" dir="ltr">
                <code className="text-[11px] font-bold text-stone-800">{SELLER_VODAFONE_CASH}</code>
                <button
                  type="button"
                  onClick={() => void handleCopyDestination(SELLER_VODAFONE_CASH)}
                  className="rounded-lg bg-red-100 text-red-800 px-2.5 py-1 text-[10px] font-bold cursor-pointer hover:bg-red-200"
                >
                  {copiedAccount ? st.coCopied : st.coCopy}
                </button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
          <p className="text-xs font-bold text-[#182437]">{st.coStep2}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">{st.coFullName}</label>
              <input
                type="text"
                required
                className={inputCls}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">{st.coContact}</label>
              <input
                type="text"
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
            <label className="block text-[11px] font-semibold text-stone-700 mb-1">{st.coTxRef}</label>
            <input
              type="text"
              dir="ltr"
              className={`${inputCls} font-mono`}
              placeholder="REF / 123456789"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
            />
          </div>

          <label className="block rounded-xl border-2 border-dashed border-[#D9C7B0] hover:border-[#182437] bg-[#F8F4EC]/70 p-3 text-center cursor-pointer transition">
            <span className="block text-xs font-bold text-[#182437]">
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

          {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#C45116] text-[#F8F4EC] py-3 text-xs font-bold hover:brightness-110 disabled:opacity-60 cursor-pointer shadow-sm"
          >
            {submitting ? st.coVerifying : st.coConfirmBtn(pkg.priceEgp)}
          </button>
        </form>
      </div>
    </div>
  );
}
