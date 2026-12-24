import type { PaymentMethodId } from '../lib/paymentGate';

export interface PaymentMethodBrand {
  id: PaymentMethodId;
  color: string;
  hoverColor: string;
  tintBg: string;
  tintBorder: string;
  badgeText: string;
}

/**
 * Single Source of Truth for Payment Method Brand Identity.
 * Shared by BOTH external payment buttons (`OrderReviewPage`) AND inside-checkout UI (`CheckoutModal`)
 * so each method's internal modal theme matches its outer button color 1:1.
 */
export const PAYMENT_BRANDS: Record<PaymentMethodId, PaymentMethodBrand> = {
  instapay: {
    id: 'instapay',
    color: '#5F259F', // Official InstaPay Egypt deep brand purple
    hoverColor: '#4D1D82',
    tintBg: '#F6F1FC',
    tintBorder: '#D9C4EE',
    badgeText: 'InstaPay',
  },
  vodafone_cash: {
    id: 'vodafone_cash',
    color: '#0F766E', // Clean, distinct Egyptian E-Wallet emerald teal
    hoverColor: '#0C615B',
    tintBg: '#EFFCF9',
    tintBorder: '#B7E5DC',
    badgeText: 'E-Wallet',
  },
};

/** Official-inspired InstaPay Egypt brand emblem SVG (bold swift IP arrows + magenta-orange spark) */
export function InstaPayLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="rgba(255,255,255,0.18)" />
      {/* Bold swift forward chevrons + stylized P mark echoing InstaPay's Egypt identity */}
      <path
        d="M9.5 11.5h4.2l4.8 6.5-4.8 6.5H9.5l4.8-6.5-4.8-6.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M17.2 11.5h5.8c3.1 0 5.3 1.85 5.3 4.85 0 2.95-2.2 4.85-5.3 4.85h-2.4v3.3h-3.4v-13Zm3.4 6.9h2.2c1.25 0 2.05-.75 2.05-2.05s-.8-2.05-2.05-2.05h-2.2v4.1Z"
        fill="#FFFFFF"
      />
      <circle cx="27.2" cy="10.2" r="2.2" fill="#FF7A2F" />
    </svg>
  );
}

/** Crisp Digital E-Wallet brand emblem SVG */
export function EWalletLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="rgba(255,255,255,0.18)" />
      {/* Wallet flap */}
      <path
        d="M10.5 13.5v-1.2a2.3 2.3 0 0 1 2.3-2.3h10.4a1.8 1.8 0 0 1 1.8 1.8v1.7"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Wallet body */}
      <rect
        x="8.5"
        y="13.5"
        width="19"
        height="13"
        rx="3.2"
        stroke="#FFFFFF"
        strokeWidth="2"
        fill="rgba(255,255,255,0.12)"
      />
      {/* Wallet clasp pocket & dot */}
      <path
        d="M21 17.5h6.5v5H21a2.5 2.5 0 0 1 0-5Z"
        fill="#FFFFFF"
      />
      <circle cx="21.4" cy="20" r="1.15" fill="#0F766E" />
    </svg>
  );
}

export function PaymentMethodIcon({
  method,
  className = 'w-6 h-6',
}: {
  method: PaymentMethodId;
  className?: string;
}) {
  return method === 'instapay' ? (
    <InstaPayLogo className={className} />
  ) : (
    <EWalletLogo className={className} />
  );
}
