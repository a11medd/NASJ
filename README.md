# نَسج. NASJ — Classic Editorial Digital Invitations Platform

**«صمّم لحظتك مع نَسج.»**

Self-serve digital invitation studio built with **React + TypeScript + Vite + Tailwind CSS + Supabase + Fawaterk**, crafted with a Classic Editorial identity (`#182437` Navy, `#F8F4EC` Ivory, `#C45116` Burnt Orange, `#F28C45` Warm Orange, `#D9C7B0` Beige).

## Key Features
- **7 Occasion Templates:** Wedding, Engagement, Marriage Contract (كتب كتاب), Birthday, Graduation, Baby Shower / Sebou, and Special Event.
- **2 Packages (EGP):**
  - **الباقة الأساسية (499 EGP):** Single-language live invitation with full inline editing, countdown, calendar, map location, and short share link.
  - **باقة VIP (899 EGP):** Theme-matched 3D gatefold envelope, embossed wax seal with live initials, bilingual support (7 languages), Egyptian/Arabic/English song library + custom audio upload, and WhatsApp RSVP wax seal.
- **Live Split-Screen Customizer:** Direct inline editing for texts, colors (with instant DOM preview & palette harmony), icons, fonts, photo focal-point framing, drag/resize positioning, 50-step Undo/Redo, and auto-saved drafts.
- **Cloud Backend & Automatic Payments:**
  - **Supabase:** Short guest links (`/?i=<slug>`), cloud media storage (`nasj-media`), and hardened RLS (`public.invitations`, `public.orders`).
  - **Fawaterk (فواتيرك):** Server-side invoice creation (`fawaterk-create-invoice`) and HMAC-SHA256 verified webhook (`fawaterk-webhook`) for 100% automatic payment verification and instant link unlock.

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
2. Deploy `supabase/functions/fawaterk-create-invoice` and `supabase/functions/fawaterk-webhook`.
3. Set `FAWATERK_API_KEY` (and optional `FAWATERK_VENDOR_KEY`) in Supabase Edge Function Secrets.
4. Set Fawaterk Webhook URL to `https://<PROJECT_REF>.supabase.co/functions/v1/fawaterk-webhook/webhook_json`.
5. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel (or `.env.local`).
