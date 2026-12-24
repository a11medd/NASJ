import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * Fawaterk Automatic Webhook Handler (JSON & Form-compatible).
 *
 * Configure in Fawaterk Dashboard → Integrations → Webhook URL:
 *   https://ffbaymwwxoszxhvmqjlm.supabase.co/functions/v1/fawaterk-webhook/webhook_json
 *
 * Security:
 *   Verifies HMAC-SHA256 `hashKey` using `FAWATERK_VENDOR_KEY` (or `FAWATERK_API_KEY`) over:
 *     `InvoiceId=${invoice_id}&InvoiceKey=${invoice_key}&PaymentMethod=${payment_method}`
 *   Only updates `public.orders.status = 'paid'` when signature matches AND `invoice_status === 'paid'`.
 */

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualLower(a: string, b: string): boolean {
  const s1 = a.trim().toLowerCase();
  const s2 = b.trim().toLowerCase();
  if (s1.length !== s2.length || s1.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i++) {
    diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  }
  return diff === 0;
}

async function parseWebhookPayload(req: Request): Promise<Record<string, unknown> | null> {
  const contentType = (req.headers.get("content-type") || "").toLowerCase();
  const rawText = await req.text();
  if (!rawText.trim()) return null;

  if (contentType.includes("application/json") || rawText.trim().startsWith("{")) {
    try {
      return JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      /* fall through to form parsing */
    }
  }

  try {
    const params = new URLSearchParams(rawText);
    const out: Record<string, unknown> = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

function extractOrderIdFromPayload(payLoad: unknown): string {
  if (!payLoad) return "";
  if (typeof payLoad === "string") {
    try {
      const parsed = JSON.parse(payLoad) as Record<string, unknown>;
      return typeof parsed.order_id === "string" ? parsed.order_id.trim() : "";
    } catch {
      return "";
    }
  }
  if (typeof payLoad === "object") {
    const obj = payLoad as Record<string, unknown>;
    return typeof obj.order_id === "string" ? obj.order_id.trim() : "";
  }
  return "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "GET") {
    return jsonResponse({ ok: true, service: "nasj-fawaterk-webhook" });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  const vendorSecret = (
    Deno.env.get("FAWATERK_VENDOR_KEY") ||
    Deno.env.get("FAWATERK_API_KEY") ||
    ""
  ).trim();
  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  if (!vendorSecret) {
    return jsonResponse({ ok: false, error: "Webhook secret not configured" }, 503);
  }

  const payload = await parseWebhookPayload(req);
  if (!payload) {
    return jsonResponse({ ok: false, error: "Empty or malformed webhook payload" }, 400);
  }

  const hashKey = String(payload.hashKey ?? payload.hash_key ?? "").trim();
  const invoiceId = String(payload.invoice_id ?? payload.invoiceId ?? "").trim();
  const invoiceKey = String(payload.invoice_key ?? payload.invoiceKey ?? "").trim();
  const paymentMethod = String(payload.payment_method ?? payload.paymentMethod ?? "").trim();
  const invoiceStatus = String(payload.invoice_status ?? payload.status ?? "").trim().toLowerCase();
  const referenceNumber = String(payload.referenceNumber ?? payload.reference_number ?? invoiceId).trim();

  if (!hashKey || !invoiceId || !invoiceKey) {
    return jsonResponse({ ok: false, error: "Missing required Fawaterk verification fields" }, 400);
  }

  // Exact Fawaterk HMAC-SHA256 verification string
  const queryParam = `InvoiceId=${invoiceId}&InvoiceKey=${invoiceKey}&PaymentMethod=${paymentMethod}`;
  const expectedHash = await computeHmacSha256Hex(vendorSecret, queryParam);

  // Also allow fallback check against FAWATERK_API_KEY if both VENDOR_KEY and API_KEY are set and differ
  const altApiKey = (Deno.env.get("FAWATERK_API_KEY") || "").trim();
  let verified = timingSafeEqualLower(hashKey, expectedHash);
  if (!verified && altApiKey && altApiKey !== vendorSecret) {
    const altHash = await computeHmacSha256Hex(altApiKey, queryParam);
    verified = timingSafeEqualLower(hashKey, altHash);
  }

  if (!verified) {
    return jsonResponse({ ok: false, error: "Invalid Fawaterk HMAC signature" }, 401);
  }

  if (invoiceStatus !== "paid") {
    return jsonResponse({ ok: true, ignored: true, invoice_status: invoiceStatus });
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ ok: false, error: "Supabase service credentials unavailable" }, 500);
  }

  const orderId = extractOrderIdFromPayload(payload.pay_load ?? payload.payLoad);
  const updateBody = JSON.stringify({
    status: "paid",
    gateway_tx_id: referenceNumber || invoiceId,
    transaction_ref: referenceNumber || invoiceId,
    payment_method_detail: paymentMethod || "fawaterk",
    fawaterk_invoice_id: invoiceId,
    fawaterk_invoice_key: invoiceKey,
    paid_at: new Date().toISOString(),
  });

  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  // Match first by fawaterk_invoice_id, then fall back to order_id from pay_load
  let updatedCount = 0;

  const byInvoiceRes = await fetch(
    `${supabaseUrl}/rest/v1/orders?fawaterk_invoice_id=eq.${encodeURIComponent(invoiceId)}`,
    { method: "PATCH", headers, body: updateBody },
  );
  if (byInvoiceRes.ok) {
    const rows = (await byInvoiceRes.json()) as unknown[];
    updatedCount = rows.length;
  }

  if (updatedCount === 0 && orderId) {
    const byOrderRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}`,
      { method: "PATCH", headers, body: updateBody },
    );
    if (byOrderRes.ok) {
      const rows = (await byOrderRes.json()) as unknown[];
      updatedCount = rows.length;
    }
  }

  return jsonResponse({
    ok: true,
    verified: true,
    invoice_id: invoiceId,
    order_id: orderId || null,
    updated: updatedCount,
  });
});
