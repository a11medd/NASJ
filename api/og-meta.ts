export default async function handler(req: any, res: any) {
  const slug = String(req.query?.slug || '').trim().replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
  const proto = req.headers?.['x-forwarded-proto'] || 'https';
  const baseUrl = (process.env.PUBLIC_SITE_URL || (host ? `${proto}://${host}` : 'https://nasj-seven.vercel.app')).replace(/\/+$/, '');

  let title = 'نَسج. NASJ — دعوة إلكترونية خاصة';
  let description = 'اضغط لفتح دعوتك الإلكترونية المصمّمة عبر نَسج.';
  let image = `${baseUrl}/og-image.jpg`;

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const supabaseKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (slug && supabaseUrl && supabaseKey) {
    try {
      const headers: Record<string, string> = { apikey: supabaseKey };
      if (!supabaseKey.startsWith('sb_publishable_')) {
        headers.Authorization = `Bearer ${supabaseKey}`;
      }
      const apiRes = await fetch(
        `${supabaseUrl}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=config&limit=1`,
        { headers },
      );
      if (apiRes.ok) {
        const rows = (await apiRes.json()) as Array<{ config?: any }>;
        const cfg = rows?.[0]?.config;
        if (cfg) {
          const primaryLang = cfg.languages?.[0]?.code || 'ar';
          const g = cfg.groom?.[primaryLang] || cfg.groom?.ar || cfg.groom?.en || '';
          const b = cfg.bride?.[primaryLang] || cfg.bride?.ar || cfg.bride?.en || '';
          const inviteT = cfg.inviteTitle?.[primaryLang] || cfg.inviteTitle?.ar || cfg.inviteTitle?.en || '';
          if (g) {
            const names = cfg.showCoupleAmpersand && b ? `${g} & ${b}` : g;
            title = inviteT ? `${names} · ${inviteT}` : names;
          }
          const d = cfg.displayDate?.[primaryLang] || cfg.displayDate?.ar || cfg.displayDate?.en || '';
          const v = cfg.venueName?.[primaryLang] || cfg.venueName?.ar || cfg.venueName?.en || '';
          if (d || v) {
            description = [d, v].filter(Boolean).join(' · ');
          }
          const cover = cfg.ogImageUrl || cfg.portraitUrl || '';
          if (cover && /^https?:\/\//i.test(String(cover))) {
            image = String(cover);
          }
        }
      }
    } catch {
      /* keep editorial defaults */
    }
  }

  const targetUrl = slug ? `${baseUrl}/?i=${encodeURIComponent(slug)}` : `${baseUrl}/`;
  const esc = (s: string) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).send(
    `<!doctype html><html lang="ar"><head><meta charset="UTF-8" /><title>${esc(title)}</title><meta property="og:type" content="website" /><meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" /><meta property="og:image" content="${esc(image)}" /><meta property="og:image:type" content="image/jpeg" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta property="og:url" content="${esc(targetUrl)}" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${esc(title)}" /><meta name="twitter:description" content="${esc(description)}" /><meta name="twitter:image" content="${esc(image)}" /><meta http-equiv="refresh" content="0;url=${esc(targetUrl)}" /></head><body><script>window.location.replace(${JSON.stringify(targetUrl)});</script><a href="${esc(targetUrl)}">Open Invitation</a></body></html>`,
  );
}
