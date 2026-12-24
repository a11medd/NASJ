import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * Telegram 1-Tap Order Approval Webhook for NASJ (نَسج.).
 *
 * - GET ?register=1 : Idempotently registers this fixed Edge Function URL with Telegram `setWebhook`.
 * - POST (from Telegram):
 *     1. `/start` or `/id` -> replies with the user's Telegram Chat ID for easy setup.
 *     2. Inline button `approve:<orderId>` / `reject:<orderId>`:
 *        - Strictly verifies sender/chat matches `TELEGRAM_ADMIN_CHAT_ID`.
 *        - Updates `public.orders.status` to `'approved'` or `'rejected'`.
 *        - Updates the Telegram message and removes buttons so the status is crystal clear.
 */

const FIXED_WEBHOOK_URL = "https://ffbaymwwxoszxhvmqjlm.supabase.co/functions/v1/telegram-webhook";

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function tgApi(botToken: string, method: string, payload: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json() as Promise<Record<string, unknown>>;
}

Deno.serve(async (req: Request) => {
  const botToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
  const adminChatId = (Deno.env.get("TELEGRAM_ADMIN_CHAT_ID") || "").trim();
  const webhookSecret = (Deno.env.get("TELEGRAM_WEBHOOK_SECRET") || "").trim();
  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  if (req.method === "GET") {
    const url = new URL(req.url);
    if (url.searchParams.get("register") === "1") {
      if (!botToken) {
        return jsonResponse({ ok: false, error: "TELEGRAM_BOT_TOKEN secret is not set yet" }, 400);
      }
      const setupPayload: Record<string, unknown> = {
        url: FIXED_WEBHOOK_URL,
        allowed_updates: ["message", "callback_query"],
      };
      if (webhookSecret) {
        setupPayload.secret_token = webhookSecret;
      }
      const tgRes = await tgApi(botToken, "setWebhook", setupPayload);
      return jsonResponse({
        ok: Boolean(tgRes.ok),
        webhookUrl: FIXED_WEBHOOK_URL,
        telegram: tgRes,
      });
    }

    return jsonResponse({
      ok: true,
      service: "nasj-telegram-webhook",
      botConfigured: Boolean(botToken),
      adminConfigured: Boolean(adminChatId),
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  if (!botToken) {
    return jsonResponse({ ok: false, error: "Bot token not configured" }, 503);
  }

  if (webhookSecret) {
    const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token") || "";
    if (incomingSecret !== webhookSecret) {
      return jsonResponse({ ok: false, error: "Invalid Telegram secret token" }, 401);
    }
  }

  let update: {
    message?: {
      chat?: { id?: number | string };
      text?: string;
    };
    callback_query?: {
      id?: string;
      from?: { id?: number | string };
      data?: string;
      message?: {
        message_id?: number;
        chat?: { id?: number | string };
        caption?: string;
        text?: string;
      };
    };
  };

  try {
    update = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  // 1. Handle `/start` or `/id` command so admin can instantly see their Chat ID
  if (update.message?.chat?.id) {
    const chatId = String(update.message.chat.id);
    const text = (update.message.text || "").trim();
    if (text.startsWith("/start") || text.startsWith("/id")) {
      await tgApi(botToken, "sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text: [
          "👋 <b>أهلًا بك في بوت مراجعة طلبات نَسج. NASJ</b>",
          "",
          `معرّف المحادثة الخاص بك (Chat ID): <code>${chatId}</code>`,
          "",
          adminChatId === chatId
            ? "✅ هذا الحساب مربوط كمسؤول معتمد — ستصلك هنا صور إيصالات الدفع فورًا مع زري الموافقة والرفض."
            : "انسخ الرقم بالأعلى وأضفه كـ <code>TELEGRAM_ADMIN_CHAT_ID</code> لتصلك إشعارات الطلبات هنا.",
        ].join("\n"),
      });
    }
    return jsonResponse({ ok: true });
  }

  // 2. Handle 1-Tap Approve / Reject Callback Button
  const cb = update.callback_query;
  if (cb?.id && cb.data) {
    const fromId = String(cb.from?.id ?? "");
    const chatId = String(cb.message?.chat?.id ?? "");

    // Strictly verify admin authorization
    if (!adminChatId || (fromId !== adminChatId && chatId !== adminChatId)) {
      await tgApi(botToken, "answerCallbackQuery", {
        callback_query_id: cb.id,
        text: "⛔ غير مصرح لك بتنفيذ هذا الإجراء.",
        show_alert: true,
      });
      return jsonResponse({ ok: false, error: "Unauthorized admin" }, 403);
    }

    const match = cb.data.match(/^(approve|reject):([A-Za-z0-9-]+)$/);
    if (!match) {
      await tgApi(botToken, "answerCallbackQuery", {
        callback_query_id: cb.id,
        text: "أمر غير معروف.",
      });
      return jsonResponse({ ok: true });
    }

    const [, action, orderId] = match;
    const nextStatus = action === "approve" ? "approved" : "rejected";

    if (supabaseUrl && serviceRoleKey) {
      await fetch(`${supabaseUrl}/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          status: nextStatus,
          reviewed_at: new Date().toISOString(),
          review_note: action === "approve" ? "Approved via Telegram" : "Rejected via Telegram",
        }),
      });
    }

    // Toast feedback inside Telegram
    await tgApi(botToken, "answerCallbackQuery", {
      callback_query_id: cb.id,
      text:
        action === "approve"
          ? `✅ تمت الموافقة على ${orderId} وفتح الرابط للعميل!`
          : `❌ تم رفض الإيصال للطلب ${orderId}.`,
    });

    // Update the Telegram message caption/text and clear buttons
    const msgId = cb.message?.message_id;
    const statusFooter =
      action === "approve"
        ? "\n\n━━━━━━━━━━━━━━\n✅ تمت الموافقة — تم فتح رابط الدعوة للعميل فورًا."
        : "\n\n━━━━━━━━━━━━━━\n❌ تم رفض الإيصال — رابط الدعوة ما زال مقفولًا.";

    if (msgId && chatId) {
      if (typeof cb.message?.caption === "string") {
        const cleanedCaption = cb.message.caption.replace(/\n*⏳[^\n]*$/m, "").trim();
        await tgApi(botToken, "editMessageCaption", {
          chat_id: chatId,
          message_id: msgId,
          caption: `${cleanedCaption}${statusFooter}`,
          reply_markup: { inline_keyboard: [] },
        });
      } else if (typeof cb.message?.text === "string") {
        const cleanedText = cb.message.text.replace(/\n*⏳[^\n]*$/m, "").trim();
        await tgApi(botToken, "editMessageText", {
          chat_id: chatId,
          message_id: msgId,
          text: `${cleanedText}${statusFooter}`,
          reply_markup: { inline_keyboard: [] },
        });
      }
    }

    return jsonResponse({ ok: true, orderId, status: nextStatus });
  }

  return jsonResponse({ ok: true });
});
