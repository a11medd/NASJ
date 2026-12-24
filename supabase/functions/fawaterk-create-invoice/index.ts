import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const PLAN_PRICES_EGP: Record<string, { price: number; label: string }> = {
  basic: { price: 499, label: "NASJ Digital Invitation — Basic Plan" },
  vip: { price: 899, label: "NASJ Digital Invitation — VIP Plan" },
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

function getFawaterkBaseUrl(): string {
  const raw = (Deno.env.get("FAWATERK_BASE_URL") || "https://app.fawaterk.com").trim();
  return raw.replace(/\/+$/, "");
}

function buildCleanReturnBase(returnUrl?: string): string {
  try {
    const parsed = new URL(returnUrl || "https://nasj.eg/");
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "https://nasj.eg/";
    }
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return "https://nasj.eg/";
  }
}

function parseCustomerIdentity(fullName: string, contact: string, orderId: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "NASJ";
  const lastName = parts.slice(1).join(" ") || "Guest";

  const trimmedContact = contact.trim();
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
  const digits = trimmedContact.replace(/[^\d]/g, "");

  const email = looksLikeEmail
    ? trimmedContact
    : `order-${orderId.toLowerCase().replace(/[^a-z0-9]/g, "")}@nasj.eg`;

  const phone = digits.length >= 10 ? digits : "01000000000";

  return { firstName, lastName, email, phone };
}

async function querySupabaseOrder(
  supabaseUrl: string,
  serviceRoleKey: string,
  orderId: string,
): Promise<Record<string, unknown> | null> {
  const res = await fetch(
    `${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}&select=order_id,status,payment_provider,payment_method_detail,fawaterk_invoice_id,paid_at&limit=1`,
    {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows[0] || null;
}

async function markOrderPaidInDb(
  supabaseUrl: string,
  serviceRoleKey: string,
  orderId: string,
  txRef: string,
  paymentMethod: string,
) {
  await fetch(
    `${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}`,
    {
      method: "PATCH",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        status: "paid",
        gateway_tx_id: txRef,
        transaction_ref: txRef,
        payment_method_detail: paymentMethod,
        paid_at: new Date().toISOString(),
      }),
    },
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const apiKey = (Deno.env.get("FAWATERK_API_KEY") || "").trim();
  const baseUrl = getFawaterkBaseUrl();

  // ── GET ?order_id=INV-XXXXXX : Zero-PII automatic status check (DB + live Fawaterk fallback) ──
  if (req.method === "GET") {
    const url = new URL(req.url);
    const orderId = (url.searchParams.get("order_id") || "").trim();
    if (!orderId || orderId.length < 5) {
      return jsonResponse({ ok: false, error: "Invalid order_id" }, 400);
    }

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, paid: false, status: "unconfigured" }, 500);
    }

    const row = await querySupabaseOrder(supabaseUrl, serviceRoleKey, orderId);
    if (!row) {
      return jsonResponse({ ok: true, orderId, paid: false, status: "not_found" });
    }

    if (row.status === "paid") {
      return jsonResponse({
        ok: true,
        orderId,
        paid: true,
        status: "paid",
        paymentMethod: row.payment_method_detail || "fawaterk",
      });
    }

    // Secondary live reconciliation: if webhook hasn't landed yet, check Fawaterk's getInvoiceData API directly
    const invoiceId = typeof row.fawaterk_invoice_id === "string" ? row.fawaterk_invoice_id : "";
    if (invoiceId && apiKey) {
      try {
        const fwRes = await fetch(`${baseUrl}/api/v2/getInvoiceData/${encodeURIComponent(invoiceId)}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
        });
        if (fwRes.ok) {
          const fwJson = (await fwRes.json()) as {
            status?: string;
            data?: {
              paid?: number | boolean;
              status_text?: string;
              invoice_status?: string;
              payment_method?: string;
              referenceNumber?: string;
              referenceId?: string;
            };
          };
          const d = fwJson.data;
          const isPaidNow =
            d?.paid === 1 ||
            d?.paid === true ||
            String(d?.status_text || d?.invoice_status || "").toLowerCase() === "paid";

          if (isPaidNow) {
            const txRef = String(d?.referenceNumber || d?.referenceId || invoiceId);
            const methodDetail = String(d?.payment_method || "fawaterk");
            await markOrderPaidInDb(supabaseUrl, serviceRoleKey, orderId, txRef, methodDetail);
            return jsonResponse({
              ok: true,
              orderId,
              paid: true,
              status: "paid",
              paymentMethod: methodDetail,
            });
          }
        }
      } catch {
        /* non-fatal; return current DB status */
      }
    }

    return jsonResponse({
      ok: true,
      orderId,
      paid: false,
      status: String(row.status || "pending"),
    });
  }

  // ── POST : Create Fawaterk Invoice Link with authoritative server-side pricing ──
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  let body: {
    orderId?: string;
    planId?: string;
    customerName?: string;
    customerContact?: string;
    customerEmail?: string;
    returnUrl?: string;
  };

  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const orderId = (body.orderId || "").trim();
  const planId = body.planId === "basic" ? "basic" : "vip";
  const plan = PLAN_PRICES_EGP[planId];
  const customerName = (body.customerName || "").trim();
  const customerContact = (body.customerContact || "").trim();

  if (!orderId || orderId.length < 5) {
    return jsonResponse({ ok: false, error: "Missing valid orderId" }, 400);
  }
  if (customerName.length < 2 || customerContact.length < 6) {
    return jsonResponse({ ok: false, error: "Customer name and contact are required" }, 400);
  }

  if (!apiKey) {
    return jsonResponse({
      ok: false,
      code: "GATEWAY_NOT_CONFIGURED",
      message:
        "Fawaterk API key (FAWATERK_API_KEY) is not configured yet in Supabase Edge Function Secrets.",
    });
  }

  const identity = parseCustomerIdentity(customerName, customerContact, orderId);
  if (body.customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customerEmail.trim())) {
    identity.email = body.customerEmail.trim();
  }

  const returnBase = buildCleanReturnBase(body.returnUrl);
  const sep = returnBase.includes("?") ? "&" : "?";

  const fawaterkPayload = {
    customer: {
      first_name: identity.firstName,
      last_name: identity.lastName,
      email: identity.email,
      phone: identity.phone,
      address: "Egypt",
    },
    cartTotal: plan.price.toFixed(2),
    currency: "EGP",
    cartItems: [
      {
        name: `${plan.label} (${orderId})`,
        price: plan.price.toFixed(2),
        quantity: "1",
      },
    ],
    redirectionUrls: {
      successUrl: `${returnBase}${sep}paid_order=${encodeURIComponent(orderId)}&fw_status=success`,
      pendingUrl: `${returnBase}${sep}paid_order=${encodeURIComponent(orderId)}&fw_status=pending`,
      failUrl: `${returnBase}${sep}paid_order=${encodeURIComponent(orderId)}&fw_status=fail`,
    },
    payLoad: {
      order_id: orderId,
      plan_id: planId,
    },
  };

  try {
    const fwRes = await fetch(`${baseUrl}/api/v2/createInvoiceLink`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(fawaterkPayload),
    });

    const fwData = (await fwRes.json()) as {
      status?: string;
      message?: string;
      data?: {
        url?: string;
        invoiceKey?: string;
        invoiceId?: number | string;
      };
    };

    if (!fwRes.ok || fwData.status !== "success" || !fwData.data?.url) {
      return jsonResponse({
        ok: false,
        code: "FAWATERK_API_ERROR",
        message: fwData.message || "Fawaterk declined creating the invoice link. Verify your API key and account status.",
      });
    }

    const invoiceId = String(fwData.data.invoiceId ?? "");
    const invoiceKey = String(fwData.data.invoiceKey ?? "");

    // Persist pending order row so the webhook & status endpoint can match reliably
    if (supabaseUrl && serviceRoleKey) {
      await fetch(`${supabaseUrl}/rest/v1/orders`, {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          order_id: orderId,
          method: "fawaterk",
          amount_egp: plan.price,
          plan_id: planId,
          customer_name: customerName,
          customer_contact: customerContact,
          transaction_ref: invoiceId || orderId,
          has_receipt_image: false,
          payment_provider: "fawaterk",
          fawaterk_invoice_id: invoiceId || null,
          fawaterk_invoice_key: invoiceKey || null,
          status: "pending",
        }),
      });
    }

    return jsonResponse({
      ok: true,
      checkoutUrl: fwData.data.url,
      invoiceId,
      invoiceKey,
      orderId,
      amountEgp: plan.price,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Failed to connect to Fawaterk API",
      },
      502,
    );
  }
});
