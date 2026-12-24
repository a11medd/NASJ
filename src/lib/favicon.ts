import type { LiveConfig } from '../liveConfig';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates an SVG data-URL favicon tailored to the invitation's theme color
 * and monogram/initials (e.g., "K & N" or single initial "L").
 */
export function buildInvitationFaviconDataUrl(config: LiveConfig): string {
  const primary = config.theme.primary || '#2D3A2E';
  const primaryDark = config.theme.primaryDark || '#1F281F';
  const left = escapeXml((config.monogramLeft || 'I').slice(0, 2).toUpperCase());
  const right = escapeXml((config.monogramRight || '').slice(0, 2).toUpperCase());
  const isCouple = config.showCoupleAmpersand && Boolean(right);

  const labelMarkup = isCouple
    ? `<text x="21" y="39" font-size="22" font-family="Georgia, 'Times New Roman', serif" font-weight="700" fill="#faf7f0" text-anchor="middle">${left}</text>
       <text x="32" y="40" font-size="15" font-family="Georgia, serif" font-style="italic" fill="#e6cfa0" text-anchor="middle">&amp;</text>
       <text x="43" y="39" font-size="22" font-family="Georgia, 'Times New Roman', serif" font-weight="700" fill="#faf7f0" text-anchor="middle">${right}</text>`
    : `<text x="32" y="42" font-size="28" font-family="Georgia, 'Times New Roman', serif" font-weight="700" fill="#faf7f0" text-anchor="middle">${left}</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <radialGradient id="g" cx="35%" cy="28%" r="80%">
        <stop offset="0" stop-color="${escapeXml(primary)}" />
        <stop offset="1" stop-color="${escapeXml(primaryDark)}" />
      </radialGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#g)" />
    <rect x="4" y="4" width="56" height="56" rx="13" fill="none" stroke="#e6cfa0" stroke-width="1.3" stroke-opacity="0.65" />
    ${labelMarkup}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Updates browser tab favicon links dynamically.
 */
export function setDocumentFavicon(href: string) {
  if (typeof document === 'undefined') return;
  const selectors = ['link[rel="icon"][type="image/svg+xml"]', 'link[rel="icon"]', 'link[rel="shortcut icon"]'];
  let updated = false;
  for (const sel of selectors) {
    const nodes = document.querySelectorAll<HTMLLinkElement>(sel);
    nodes.forEach((node) => {
      node.href = href;
      if (href.startsWith('data:image/svg+xml')) {
        node.type = 'image/svg+xml';
      }
      updated = true;
    });
  }
  if (!updated) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = href;
    document.head.appendChild(link);
  }
}
