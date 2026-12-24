import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const PLAN_PRICES_EGP: Record<string, { price: number; labelAr: string }> = {
  basic: { price: 499, labelAr: "الباقة الأساسية" },
  vip: { price: 899, labelAr: "باقة VIP" },
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendTelegramReviewAlert(params: {
  botToken: string;
  chatId: string;
  orderId: string;
  planLabelAr: string;
  amountEgp: number;
  method: string;
  customerName: string;
  customerContact: string;
  transactionRef: string;
  receiptUrl: string;
}): Promise<{ ok: boolean; messageId?: number; error?: string }> {
  const methodLabel = params.method === "vodafone_cash" ? "فودافون كاش (Vodafone Cash)" : "إنستاباي (InstaPay)";
  const caption = [
    "🧾 <b>طلب دفع جديد — نَسج. NASJ</b>",
    "",
    `🆔 <b>رقم الطلب:</b> <code>${escapeHtml(params.orderId)}</code>`,
    `💎 <b>الباقة:</b> ${escapeHtml(params.planLabelAr)} — <b>${params.amountEgp} ج.م</b>`,
    `💳 <b>طريقة الدفع:</b> ${escapeHtml(methodLabel)}`,
    `👤 <b>اسم العميل:</b> ${escapeHtml(params.customerName)}`,
    `📱 <b>التواصل:</b> <code>${escapeHtml(params.customerContact)}</code>`,
    `🔢 <b>رقم المرجع:</b> <code>${escapeHtml(params.transactionRef)}</code>`,
    "",
    "⏳ <b>الحالة:</b> بانتظار مراجعتك — الرابط مقفول حتى تضغط موافقة.",
  ].join("\n");

  const replyMarkup = {
    inline_keyboard: [
      [
        { text: "✅ موافقة وفتح الرابط", callback_data: `approve:${params.orderId}` },
        { text: "❌ رفض الإيصال", callback_data: `reject:${params.orderId}` },
      ],
    ],
  };

  // Try sending with the receipt image attached first
  if (params.receiptUrl && /^https?:\/\//i.test(params.receiptUrl)) {
    try {
      const photoRes = await fetch(`https://api.telegram.org/bot${params.botToken}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: params.chatId,
          photo: params.receiptUrl,
          caption,
          parse_mode: "HTML",
          reply_markup: replyMarkup,
        }),
      });
      const photoJson = (await photoRes.json()) as {
        ok?: boolean;
        result?: { message_id?: number };
        description?: string;
      };
      if (photoRes.ok && photoJson.ok) {
        return { ok: true, messageId: photoJson.result?.message_id };
      }
    } catch {
      /* fall through to text message with link */
    }
  }

  // Fallback to sendMessage with clickable receipt link
  try {
    const textWithLink = params.receiptUrl
      ? `${caption}\n\n🖼️ <a href="${escapeHtml(params.receiptUrl)}">عرض صورة الإيصال</a>`
      : caption;
    const msgRes = await fetch(`https://api.telegram.org/bot${params.botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: params.chatId,
        text: textWithLink,
        parse_mode: "HTML",
        reply_markup: replyMarkup,
      }),
    });
    const msgJson = (await msgRes.json()) as {
      ok?: boolean;
      result?: { message_id?: number };
      description?: string;
    };
    if (msgRes.ok && msgJson.ok) {
      return { ok: true, messageId: msgJson.result?.message_id };
    }
    return { ok: false, error: msgJson.description || "Telegram API error" };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Telegram network error" };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ ok: false, error: "Supabase backend not configured" }, 500);
  }

  // ── GET ?order_id=INV-XXXXXX : Zero-PII live approval status check ──
  if (req.method === "GET") {
    const url = new URL(req.url);
    const orderId = (url.searchParams.get("order_id") || "").trim();
    if (!orderId || orderId.length < 5) {
      return jsonResponse({ ok: false, error: "Invalid order_id" }, 400);
    }

    const res = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}&select=order_id,status,reviewed_at&limit=1`,
      {
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
      },
    );

    if (!res.ok) {
      return jsonResponse({ ok: false, status: "error", approved: false }, 500);
    }

    const rows = (await res.json()) as Array<{
      order_id?: string;
      status?: string;
      reviewed_at?: string | null;
    }>;

    const row = rows[0];
    if (!row) {
      return jsonResponse({
        ok: true,
        orderId,
        status: "not_found",
        approved: false,
      });
    }

    const status = String(row.status || "pending_review");
    const approved = status === "approved" || status === "paid";

    return jsonResponse({
      ok: true,
      orderId,
      status,
      approved,
      reviewedAt: row.reviewed_at || null,
    });
  }

  // ── POST : Submit receipt for admin review & send instant Telegram alert ──
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  let body: {
    orderId?: string;
    method?: string;
    planId?: string;
    customerName?: string;
    customerContact?: string;
    transactionRef?: string;
    receiptUrl?: string;
  };

  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  const orderId = (body.orderId || "").trim();
  const method = body.method === "vodafone_cash" ? "vodafone_cash" : "instapay";
  const planId = body.planId === "basic" ? "basic" : "vip";
  const plan = PLAN_PRICES_EGP[planId];
  const customerName = (body.customerName || "").trim();
  const customerContact = (body.customerContact || "").trim();
  const transactionRef = (body.transactionRef || "").trim().toUpperCase();
  const receiptUrl = (body.receiptUrl || "").trim();

  if (!orderId || orderId.length < 5) {
    return jsonResponse({ ok: false, error: "Missing valid orderId" }, 400);
  }
  if (customerName.length < 2 || customerContact.length < 6 || transactionRef.length < 4) {
    return jsonResponse({ ok: false, error: "Customer details and transaction reference are required" }, 400);
  }
  if (!receiptUrl) {
    return jsonResponse({ ok: false, error: "Receipt image is required for review" }, 400);
  }

  // Upsert order strictly as `pending_review` (NEVER approved until admin taps Telegram button)
  const dbRes = await fetch(`${supabaseUrl}/rest/v1/orders`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      order_id: orderId,
      method,
      amount_egp: plan.price,
      plan_id: planId,
      customer_name: customerName,
      customer_contact: customerContact,
      transaction_ref: transactionRef,
      has_receipt_image: true,
      receipt_url: receiptUrl,
      payment_provider: "telegram_review",
      status: "pending_review",
      reviewed_at: null,
      review_note: null,
    }),
  });

  if (!dbRes.ok) {
    return jsonResponse({ ok: false, error: "Failed to save order for review" }, 500);
  }

  const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
  const adminChatId = (Deno.env.get("TELEGRAM_ADMIN_CHAT_ID") || "").trim();

  let telegramSent = false;
  let telegramError: string | undefined;

  if (botToken && adminChatId) {
    const tg = await sendTelegramReviewAlert({
      botToken,
      chatId: adminChatId,
      orderId,
      planLabelAr: plan.labelAr,
      amountEgp: plan.price,
      method,
      customerName,
      customerContact,
      transactionRef,
      receiptUrl,
    });
    telegramSent = tg.ok;
    telegramError = tg.error;

    if (tg.ok && tg.messageId) {
      await fetch(`${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ telegram_message_id: tg.messageId }),
      });
    }
  } else {
    telegramError = "TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID not configured yet";
  }

  return jsonResponse({
    ok: true,
    orderId,
    status: "pending_review",
    approved: false,
    telegramSent,
    ...(telegramError ? { note: telegramError } : {}),
  });
});
