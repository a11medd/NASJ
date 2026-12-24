/**
 * NASJ Cloud Storage, Short-Link Publisher & Order Persistence Layer.
 *
 * - Production mode (when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are set):
 *   1. Uploads custom cover photos & audio files to Supabase Storage (`nasj-media`)
 *      returning permanent HTTPS URLs (enabling real WhatsApp og:image previews & custom songs).
 *   2. Saves invitation JSON into the `invitations` table under a short slug (e.g. `karim-nour-4821`).
 *   3. Serves short guest links: `${origin}/?i=${slug}` (and supports `/i/${slug}`).
 *   4. Logs verified payment orders into the `orders` table.
 *
 * - Zero-config local mode (out-of-the-box without keys):
 *   Persists short-slug invitations in `localStorage` (`nasj-published-v1`) so `?i=<slug>` works
 *   immediately on localhost, with portable `#invite=...` fallback for cross-browser preview.
 */

import type { LiveConfig } from '../liveConfig';
import type { InSitePaymentPayload } from './paymentGate';

const ENV = (import.meta as unknown as { env?: Record<string, string> }).env || {};
const SUPABASE_URL = (ENV.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = ENV.VITE_SUPABASE_ANON_KEY || '';
const MEDIA_BUCKET = ENV.VITE_SUPABASE_MEDIA_BUCKET || 'nasj-media';

const LOCAL_PUBLISHED_KEY = 'nasj-published-v1';

export function isCloudConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function buildShortSlug(baseSlug: string, orderId?: string): string {
  const clean = (baseSlug || 'invite')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'invite';
  const suffix = orderId
    ? orderId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toLowerCase()
    : Math.random().toString(36).slice(2, 6);
  return `${clean}-${suffix}`;
}

export function extractShortSlugFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const qp = new URLSearchParams(window.location.search).get('i');
    if (qp && /^[a-z0-9-]{3,64}$/i.test(qp)) return qp.toLowerCase();
    const pathMatch = window.location.pathname.match(/^\/i\/([a-z0-9-]{3,64})\/?$/i);
    if (pathMatch) return pathMatch[1].toLowerCase();
  } catch {
    /* ignore */
  }
  return null;
}

function supabaseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    ...extra,
  };
  // Legacy JWT anon keys use Authorization Bearer; modern sb_publishable_* keys authenticate via apikey header
  if (SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

async function dataUrlToBlob(dataUrl: string): Promise<{ blob: Blob; ext: string }> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const mime = blob.type || 'image/jpeg';
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : mime.includes('mpeg') ? 'mp3' : 'jpg';
  return { blob, ext };
}

/**
 * Uploads a File, Blob, or data: URL to Supabase Storage and returns its permanent public URL.
 * Returns null if cloud storage is not configured or upload fails.
 */
export async function uploadMediaToCloud(
  source: File | string,
  folder: 'covers' | 'audio' | 'receipts',
  slugHint: string,
): Promise<string | null> {
  if (!isCloudConfigured()) return null;
  try {
    let blob: Blob;
    let ext: string;
    if (typeof source === 'string') {
      if (!source.startsWith('data:') && !source.startsWith('blob:')) return source;
      const parsed = await dataUrlToBlob(source);
      blob = parsed.blob;
      ext = parsed.ext;
    } else {
      blob = source;
      ext = source.name.split('.').pop()?.toLowerCase() || 'bin';
    }

    const safeSlug = slugHint.replace(/[^a-z0-9-]/gi, '').slice(0, 28) || 'asset';
    const objectPath = `${folder}/${safeSlug}-${Date.now()}.${ext}`;
    const uploadRes = await fetch(`${SUPABASE_URL}/storage/v1/object/${MEDIA_BUCKET}/${objectPath}`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': blob.type || 'application/octet-stream',
        'x-upsert': 'true',
      }),
      body: blob,
    });

    if (!uploadRes.ok) return null;
    return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${objectPath}`;
  } catch {
    return null;
  }
}

export interface PublishResult {
  slug: string;
  shortUrl: string;
  mode: 'cloud' | 'local';
}

/**
 * Publishes the finalized invitation under a clean short slug (`?i=<slug>`).
 * Uploads custom media to Supabase Storage when configured; falls back cleanly to local storage.
 */
export async function publishInvitation(
  config: LiveConfig,
  orderId: string,
): Promise<PublishResult> {
  const slug = buildShortSlug(config.slug, orderId);
  let persistedConfig: LiveConfig = { ...config };

  if (isCloudConfigured()) {
    try {
      // Upload custom cover photo & OG crop if present as data: URLs
      if (config.portraitUrl.startsWith('data:')) {
        const uploadedCover = await uploadMediaToCloud(config.portraitUrl, 'covers', `${slug}-cover`);
        if (uploadedCover) persistedConfig = { ...persistedConfig, portraitUrl: uploadedCover };
      }
      if (config.ogImageUrl.startsWith('data:')) {
        const uploadedOg = await uploadMediaToCloud(config.ogImageUrl, 'covers', `${slug}-og`);
        if (uploadedOg) persistedConfig = { ...persistedConfig, ogImageUrl: uploadedOg };
      }
      if (config.music.url.startsWith('blob:') || config.music.url.startsWith('data:')) {
        const uploadedAudio = await uploadMediaToCloud(config.music.url, 'audio', `${slug}-audio`);
        if (uploadedAudio) {
          persistedConfig = {
            ...persistedConfig,
            music: { ...persistedConfig.music, url: uploadedAudio },
          };
        }
      }

      const res = await fetch(`${SUPABASE_URL}/rest/v1/invitations`, {
        method: 'POST',
        headers: supabaseHeaders({
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        }),
        body: JSON.stringify({
          slug,
          order_id: orderId,
          plan: persistedConfig.plan,
          occasion: persistedConfig.occasion,
          config: persistedConfig,
        }),
      });

      if (res.ok) {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        return {
          slug,
          shortUrl: `${origin}/?i=${slug}`,
          mode: 'cloud',
        };
      }
    } catch {
      /* fall through to local short-link registry */
    }
  }

  // Local short-link persistence (works immediately on localhost & same browser)
  try {
    const raw = window.localStorage.getItem(LOCAL_PUBLISHED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, LiveConfig>) : {};
    map[slug] = {
      ...persistedConfig,
      music: {
        ...persistedConfig.music,
        url: persistedConfig.music.url.startsWith('blob:') ? '' : persistedConfig.music.url,
      },
    };
    window.localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(map));
  } catch {
    /* quota fallback handled gracefully */
  }

  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/';
  return {
    slug,
    shortUrl: `${base}?i=${slug}`,
    mode: 'local',
  };
}

/**
 * Loads a published invitation by its short slug from Supabase (or local registry).
 */
export async function fetchPublishedInvitation(slug: string): Promise<Partial<LiveConfig> | null> {
  if (isCloudConfigured()) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=config&limit=1`,
        { headers: supabaseHeaders() },
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{ config?: Partial<LiveConfig> }>;
        if (rows[0]?.config) return rows[0].config;
      }
    } catch {
      /* fall through to local */
    }
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_PUBLISHED_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, Partial<LiveConfig>>;
    return map[slug] || null;
  } catch {
    return null;
  }
}

/**
 * Logs verified direct-transfer order metadata to Supabase `orders` table when configured.
 */
export async function recordOrderInCloud(payload: InSitePaymentPayload): Promise<void> {
  if (!isCloudConfigured()) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      }),
      body: JSON.stringify({
        order_id: payload.orderId,
        method: payload.method,
        amount_egp: payload.amountEgp,
        plan_id: payload.planId,
        customer_name: payload.customerName,
        customer_contact: payload.customerContact,
        transaction_ref: payload.transactionRef,
        has_receipt_image: payload.hasReceiptImage,
        receipt_url: payload.receiptUrl || null,
        payment_provider: 'direct_transfer',
        status: 'verified',
      }),
    });
  } catch {
    /* non-blocking */
  }
}

export interface FawaterkInvoiceResult {
  ok: boolean;
  checkoutUrl?: string;
  invoiceId?: string;
  invoiceKey?: string;
  orderId?: string;
  code?: string;
  message?: string;
}

/**
 * Calls the live Supabase Edge Function `fawaterk-create-invoice` to generate a hosted
 * Fawaterk checkout invoice with server-side authoritative EGP pricing (499 / 899 EGP).
 */
export async function createFawaterkInvoice(params: {
  orderId: string;
  planId: string;
  customerName: string;
  customerContact: string;
  returnUrl?: string;
}): Promise<FawaterkInvoiceResult> {
  if (!isCloudConfigured()) {
    return { ok: false, code: 'CLOUD_NOT_CONFIGURED', message: 'Supabase backend is not configured.' };
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/fawaterk-create-invoice`, {
      method: 'POST',
      headers: supabaseHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        ...params,
        returnUrl: params.returnUrl || (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined),
      }),
    });
    const data = (await res.json()) as FawaterkInvoiceResult;
    return data;
  } catch (err) {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: err instanceof Error ? err.message : 'Network error connecting to Fawaterk Edge Function',
    };
  }
}

export interface FawaterkOrderStatusResult {
  ok: boolean;
  orderId?: string;
  paid: boolean;
  status: string;
  paymentMethod?: string;
}

/**
 * Checks whether Fawaterk's cryptographically verified webhook (or live getInvoiceData check)
 * has marked `orderId` as `paid` in Supabase — exposes zero customer PII.
 */
export async function checkFawaterkOrderStatus(orderId: string): Promise<FawaterkOrderStatusResult> {
  if (!isCloudConfigured() || !orderId) {
    return { ok: false, paid: false, status: 'unconfigured' };
  }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/functions/v1/fawaterk-create-invoice?order_id=${encodeURIComponent(orderId)}`,
      {
        method: 'GET',
        headers: supabaseHeaders(),
      },
    );
    if (!res.ok) return { ok: false, paid: false, status: 'error' };
    const data = (await res.json()) as FawaterkOrderStatusResult;
    return data;
  } catch {
    return { ok: false, paid: false, status: 'network_error' };
  }
}
