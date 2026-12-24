/**
 * NASJ In-Site Payment Gate & Admin Review State.
 * The shareable invitation link remains strictly LOCKED until the admin reviews
 * the uploaded transfer receipt via Telegram and taps Approve (`status === 'approved'`).
 */

export type PaymentMethodId = 'instapay' | 'vodafone_cash';
export type OrderReviewStatus = 'idle' | 'pending_review' | 'approved' | 'rejected';

export interface InSitePaymentPayload {
  orderId: string;
  method: PaymentMethodId;
  amountEgp: number;
  planId: string;
  customerName: string;
  customerContact: string;
  transactionRef: string;
  hasReceiptImage: boolean;
  receiptUrl?: string;
}

const ORDER_ID_KEY = 'invite-studio-order-id-v1';
const PAID_ORDERS_KEY = 'invite-studio-paid-orders-v1';
const REVIEW_STATUS_KEY = 'nasj-order-review-status-v1';

function generateFreshOrderId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const orderId = `INV-${code}`;
  try {
    window.localStorage.setItem(ORDER_ID_KEY, orderId);
  } catch {
    /* ignore */
  }
  return orderId;
}

export function getOrCreateOrderId(): string {
  try {
    const existing = window.localStorage.getItem(ORDER_ID_KEY);
    if (existing && /^INV-[A-Z0-9]{6}$/.test(existing)) return existing;
  } catch {
    /* ignore */
  }
  return generateFreshOrderId();
}

/**
 * Ensures returning customers who already paid for a previous invitation
 * receive a fresh Order ID when starting a brand-new template design.
 */
export function rotateOrderIdIfPaid(): string {
  const current = getOrCreateOrderId();
  if (isOrderPaid(current)) {
    return generateFreshOrderId();
  }
  return current;
}

export function isOrderPaid(orderId: string): boolean {
  try {
    const raw = window.localStorage.getItem(PAID_ORDERS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return Array.isArray(list) && list.includes(orderId);
  } catch {
    return false;
  }
}

export function markOrderPaid(orderId: string) {
  try {
    const raw = window.localStorage.getItem(PAID_ORDERS_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    if (!list.includes(orderId)) {
      list.push(orderId);
      window.localStorage.setItem(PAID_ORDERS_KEY, JSON.stringify(list));
    }
    setOrderReviewStatus(orderId, 'approved');
  } catch {
    /* ignore */
  }
}

export function getOrderReviewStatus(orderId: string): OrderReviewStatus {
  if (isOrderPaid(orderId)) return 'approved';
  try {
    const raw = window.localStorage.getItem(REVIEW_STATUS_KEY);
    if (!raw) return 'idle';
    const map = JSON.parse(raw) as Record<string, OrderReviewStatus>;
    return map[orderId] || 'idle';
  } catch {
    return 'idle';
  }
}

export function setOrderReviewStatus(orderId: string, status: OrderReviewStatus) {
  try {
    const raw = window.localStorage.getItem(REVIEW_STATUS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, OrderReviewStatus>) : {};
    map[orderId] = status;
    window.localStorage.setItem(REVIEW_STATUS_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}
