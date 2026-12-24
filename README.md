# نَسج. NASJ — Classic Editorial Digital Invitations Platform

**«صمّم لحظتك مع نَسج.»**

Self-serve digital invitation studio built with **React + TypeScript + Vite + Tailwind CSS + Supabase + Telegram 1-Tap Admin Review**, crafted with a Classic Editorial identity (`#182437` Navy, `#F8F4EC` Ivory, `#C45116` Burnt Orange, `#F28C45` Warm Orange, `#D9C7B0` Beige).

## Key Features
- **7 Occasion Templates:** Wedding, Engagement, Marriage Contract (كتب كتاب), Birthday, Graduation, Baby Shower / Sebou, and Special Event.
- **2 Packages (EGP):**
  - **الباقة الأساسية (499 EGP):** Single-language live invitation with full inline editing, countdown, calendar, map location, and short share link.
  - **باقة VIP (899 EGP):** Theme-matched 3D gatefold envelope, embossed wax seal with live initials, bilingual support (7 languages), Egyptian/Arabic/English song library + custom audio upload, and WhatsApp RSVP wax seal.
- **Live Split-Screen Customizer:** Direct inline editing for texts, colors, icons, fonts, photo focal-point framing, drag/resize positioning, 50-step Undo/Redo, and auto-saved drafts.
- **Receipt Verification via Telegram 1-Tap Approval:**
  - Customer transfers via **InstaPay** or **E-Wallet (محفظة إلكترونية)** and uploads the receipt screenshot.
  - Link remains strictly **LOCKED** (`pending_review`) while the merchant receives an instant Telegram message containing the receipt photo, transfer reference, and **Approve / Reject** inline buttons.
  - One tap on **Approve** updates Supabase and automatically unlocks & publishes the customer's short link (`/i/<slug>`).

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Testing & Build

```bash
npm test
npm run typecheck
npm run build
```

## Production Setup
1. Apply [`supabase/schema.sql`](./supabase/schema.sql) to your Supabase project.
2. Deploy `supabase/functions/order-review` and `supabase/functions/telegram-webhook`.
3. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_CHAT_ID` in Supabase Edge Function Secrets, then register the webhook via `GET /functions/v1/telegram-webhook?register=1`.
4. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel.
