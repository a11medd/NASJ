export default async function handler(req: any, res: any) {
  const slug = String(req.query?.slug || '').trim();
  const baseUrl = process.env.PUBLIC_SITE_URL || 'https://your-platform.vercel.app';
  let title = 'Digital Wedding Invitation';
  let description = 'Tap to open your wedding invitation.';
  let image = `${baseUrl}/og-image.jpg`;

  if (slug && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const apiRes = await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=config`,
        {
          headers: {
            apikey: process.env.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
          },
        }
      );
      const rows = (await apiRes.json()) as Array<{ config?: any }>;
      const cfg = rows?.[0]?.config;
      if (cfg?.groom && cfg?.bride) {
        title = `${cfg.groom.en} & ${cfg.bride.en} · Wedding Invitation`;
        description = `${cfg.displayDate?.en || ''} · ${cfg.venueName?.en || ''}`;
        if (cfg.portraitUrl && !String(cfg.portraitUrl).startsWith('data:')) {
          image = cfg.portraitUrl;
        }
      }
    } catch {
      // keep defaults
    }
  }

  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`<!doctype html><html><head><meta charset="UTF-8" /><title>${esc(title)}</title><meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" /><meta property="og:image" content="${esc(image)}" /><meta name="twitter:card" content="summary_large_image" /><meta http-equiv="refresh" content="0;url=/#${encodeURIComponent(slug)}" /></head><body><a href="/">Open Invitation</a></body></html>`);
}
