// Shared page parts: head, header, footer, phone bar and small text helpers.
export const ORIGIN = 'https://adult-asa.org';
export const DISCORD = 'https://discord.gg/adultasa';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ENTITIES[char]);

/** Inline text with **bold**, `code` and [label](link). Everything else is escaped. */
export function inline(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(((?:https:\/\/|\/|#)[^)\s]*)\)/g, (_, label, href) => `<a class="link" href="${href}">${label}</a>`);
}

export const discordButton = (cls = 'btn go') => `<a class="${cls}" href="${DISCORD}">Join Discord · 18+</a>`;
export const copyButton = (text, label = 'Copy', cls = 'btn go') =>
  `<button class="${cls}" type="button" data-copy="${esc(text)}"><span data-copy-label aria-live="polite">${esc(label)}</span></button>`;
/** Map picture. The small card is for lists, the large one for a chosen map. The map's name always sits beside it, so alt stays empty. */
export const mapArt = (key, { large = false, lazy = true } = {}) =>
  `<img class="art" src="/assets/maps/${key}${large ? '' : '-card'}.webp" alt="" ${large ? 'width="872" height="445"' : 'width="432" height="220"'}${lazy ? ' loading="lazy"' : ''}>`;

const NAV = [['Servers', '/servers'], ['Guides', '/guides'], ['Mods', '/mods'], ['Leaderboard', '/playtime'], ['Updates', '/updates'], ['Server media', '/media'], ['Community', '/community']];
const brand = (line) => `<a class="brand" href="/" aria-label="Adult ASA home"><img src="/assets/logo-60.webp" srcset="/assets/logo-60.webp 1x, /assets/logo-120.webp 2x, /assets/logo-180.webp 3x" alt="" width="60" height="60"><span><b>Adult ASA</b><span>${line}</span></span></a>`;
const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const current = (page, href) => (page === href ? ' aria-current="page"' : '');

const header = (section) => `<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap in">
${brand('PvE Cluster')}
<nav class="nav" aria-label="Main">${NAV.map(([label, href]) => `<a href="${href}"${current(section, href)}>${label}</a>`).join('')}</nav>
<a class="helpl" href="/recovery"${current(section, '/recovery')}>Get help</a>
${discordButton()}
</div></header>`;

const FOOTER = [['Updates', '/updates'], ['Server media', '/media'], ['Servers', '/servers'], ['Join', '/join'], ['Rates', '/rates'], ['Rules', '/rules'], ['FAQ', '/faq'],
  ['Player profiles', '/meet-the-players'], ['Support Adult ASA', '/contribute'], ['Get help', '/recovery']];
const footer = (data) => `<footer class="ftr"><div class="wrap">
${brand(esc(data.identity.tagline))}
<nav aria-label="Footer">${FOOTER.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}<a href="${DISCORD}">Discord · 18+</a></nav>
<p class="note">Independent community server. Not affiliated with Studio Wildcard.</p>
</div></footer>`;

const phoneBar = (section, data) => {
  const more = [['Updates', '/updates', 'News from Pepper'], ['Server media', '/media', 'Pictures and videos'], ['Servers', '/servers', `${data.maps.length} maps`], ['How to join', '/join', 'Four steps'], ['Mods', '/mods', `${data.mods.filter((mod) => !mod.paused).length} mods`],
    ['Rules', '/rules', 'Discord and in-game'], ['Player profiles', '/meet-the-players', 'Search survivors'],
    ['Community', '/community', 'Markets, shop, casino'], ['Support Adult ASA', '/contribute', 'Donor rewards'], ['Get help', '/recovery', 'Report an in-game bug loss']];
  return `<div class="barpos"><nav class="bar" aria-label="Quick links">
<a href="/servers"${current(section, '/servers')}>${icon('M9 4L3 6.5V20l6-2.5L15 20l6-2.5V4l-6 2.5L9 4ZM9 4v13.5M15 6.5V20')}Maps</a>
<a href="/guides"${current(section, '/guides')}>${icon('M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6Z')}Guides</a>
<a href="/#rexy">${icon('M4 5h16v11H11l-5 4v-4H4ZM8 10h.01M12 10h.01M16 10h.01')}Ask Rexy</a>
<a href="/playtime"${current(section, '/playtime')}>${icon('M4 20V11h5v9M9.5 20V5h5v15M15 20v-6h5v6M3 20h18')}Leaders</a>
<details class="more"><summary>${icon('M4 7h16M4 12h16M4 17h16')}<span class="shut">More</span><span class="open">Close</span></summary>
<div class="sheet">${more.map(([label, href, hint]) => `<a href="${href}">${label}<span>${hint}</span></a>`).join('')}${discordButton()}</div></details>
</nav></div>`;
};

/**
 * @param page.path    public address, also the canonical link
 * @param page.section menu item to mark as current
 * @param page.scripts extra files after site.js
 */
export function layout(page, data) {
  const { path, title, description, section = path, styles = [], scripts = [], body, name = '', index = true } = page;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#050e17">
<link rel="canonical" href="${ORIGIN}${path}">${index ? '' : '\n<meta name="robots" content="noindex">'}
<meta property="og:site_name" content="Adult ASA">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${ORIGIN}${path}">
<meta property="og:image" content="${ORIGIN}/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/assets/logo-180.png">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">${styles.map((href) => `\n<link rel="stylesheet" href="${href}">`).join('')}
<script src="/assets/site.js" defer></script>${scripts.map((src) => `\n<script src="${src}" type="module"></script>`).join('')}
</head>
<body${name ? ` data-page="${name}"` : ''}>
${header(section)}
<main id="main">
${body.trim()}
</main>
${footer(data)}
${phoneBar(section, data)}
</body>
</html>
`;
}

/** Plain page opening for pages without their own artwork. */
export const pageTop = (heading, intro, extra = '') => `<section class="top"><div class="wrap stack"><h1>${heading}</h1><p class="sub lead">${intro}</p>${extra}</div></section>`;
