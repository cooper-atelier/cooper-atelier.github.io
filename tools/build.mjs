#!/usr/bin/env node
// ---------------------------------------------------------------------------
//  Static site generator for cooper-atelier.github.io
//  No dependencies.  Usage:  node tools/build.mjs
//  Reads content/site.mjs and writes plain HTML to the repository root, so the
//  result can be served as-is by GitHub Pages and Cloudflare Pages.
// ---------------------------------------------------------------------------

import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, nav, ui, home, projects, residencyVideo, news, bio, research } from '../content/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOMAIN = 'https://cooper-atelier.github.io';

// --- auto-synced Zhihu column data (see tools/sync-zhihu.mjs) ---------------
// content/zhihu.json is optional: when it is missing (or empty) the hand-kept
// `essays` list in content/site.mjs is used, so a failed sync never breaks the
// site.
let zhihu = null;
try {
  const data = JSON.parse(readFileSync(join(ROOT, 'content', 'zhihu.json'), 'utf8'));
  if (Array.isArray(data.essays) && data.essays.length) zhihu = data;
} catch {
  zhihu = null;
}
const ESSAY_LIMIT = 6;
const isSynced = (p) => p.slug === 'math-mysticism' && zhihu;
const essaysOf = (p) => (isSynced(p) ? zhihu.essays : p.essays || []).slice(0, ESSAY_LIMIT);
const essayCountOf = (p) => (isSynced(p) && zhihu.total) || p.essayCount || (p.essays || []).length;
/** Replace the {n} placeholder in `period` with the current essay count. */
const periodText = (p, lang) => {
  const raw = t(p.period, lang);
  return raw.includes('{n}') ? raw.replace(/\{n\}/g, String(essayCountOf(p))) : raw;
};

// ------------------------------- helpers ----------------------------------
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (obj, lang) => (obj == null ? '' : typeof obj === 'string' ? obj : obj[lang] ?? obj.en ?? '');
const pad2 = (n) => String(n).padStart(2, '0');

const dimCache = new Map();
/** Read intrinsic pixel size of JPEG / PNG / WebP / GIF without dependencies. */
function imageSize(rel) {
  if (dimCache.has(rel)) return dimCache.get(rel);
  let out = null;
  try {
    const buf = readFileSync(join(ROOT, rel));
    out = sniffSize(buf);
  } catch {
    out = null;
  }
  dimCache.set(rel, out);
  return out;
}
function sniffSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length - 9) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
    return null;
  }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const f = b.toString('ascii', 12, 16);
    if (f === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (f === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
    if (f === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  }
  if (b.toString('ascii', 0, 3) === 'GIF') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  return null;
}

function img(src, alt = '', opts = {}) {
  const d = imageSize(src);
  const attrs = [
    `src="${esc(src)}"`,
    `alt="${esc(alt)}"`,
    d ? `width="${d.w}" height="${d.h}"` : '',
    opts.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"',
    'decoding="async"',
    opts.class ? `class="${opts.class}"` : '',
    opts.style ? `style="${opts.style}"` : '',
  ].filter(Boolean);
  return `<img ${attrs.join(' ')}>`;
}

const ICON = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>',
  zhihu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h9.5M4 9.5h9.5M7 5.5v9.5c0 1.6-.9 3-2.6 4M7 12.5l4.6 5.2"/><path d="M14.5 19.5 17 9h3l2.5 10.5M15.6 14.5h6.3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowUpRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
};
const icon = (name, cls = '') => `<span class="icon ${cls}">${ICON[name]}</span>`;

const mark = `<svg class="brand-mark" viewBox="0 0 40 24" aria-hidden="true"><circle cx="14" cy="12" r="9.5"/><circle cx="26" cy="12" r="9.5"/></svg>`;

function isExternal(url) {
  return /^https?:\/\//.test(url) || /^mailto:/.test(url);
}
/** Site-relative URL of a top-level page in the current language. */
const pageHref = (lang, root, page) => `${root}${lang === 'zh' ? 'cn/' : ''}${page}`;
const HOME = 'index.html';
const PAGES = { home: 'index.html', projects: 'projects.html', research: 'research.html', about: 'about.html' };
const ART_ALT = { en: 'Painting by Cooper (Zhengyuan Gao)', zh: '高政鸢（Cooper）的绘画作品' };
const absUrl = (p) => (isExternal(p) ? p : `${DOMAIN}/${p.replace(/^\//, '')}`);
function projectUrl(p, lang) {
  const href = (lang === 'zh' && p.hrefZh) || p.href;
  if (href) return href;
  return p.page;
}

// ------------------------- generated vector art ---------------------------
/** Cover for the "Mathematical Mysticism" column: the lemniscatic elliptic curve y² = x³ − x. */
function ellipticSvg() {
  // y² = x³ − x: an oval component on [-1, 0] and an unbounded branch from x = 1.
  const W = 600, H = 400, s = 125, ox = 272, oy = 200;
  const X = (x) => (ox + x * s).toFixed(1), Y = (y) => (oy - y * s).toFixed(1);
  const f = (x) => Math.sqrt(Math.max(0, x * x * x - x));
  const path = (xs) => {
    const up = xs.map((x, i) => `${i ? 'L' : 'M'}${X(x)} ${Y(f(x))}`).join(' ');
    const down = xs.slice().reverse().map((x) => `L${X(x)} ${Y(-f(x))}`).join(' ');
    return `${up} ${down}`;
  };
  const oval = path(Array.from({ length: 80 }, (_, i) => -1 + (i / 79)));
  const branch = path(Array.from({ length: 80 }, (_, i) => 1 + (i / 79) * 0.53));
  const dots = [];
  for (let gx = 20; gx < W; gx += 44) for (let gy = 20; gy < H; gy += 44) dots.push(`<circle cx="${gx}" cy="${gy}" r="1"/>`);
  const roots = [-1, 0, 1].map((x) => `<circle class="root" cx="${X(x)}" cy="${Y(0)}" r="4.5"/>`).join('');
  return `
<svg class="elliptic" viewBox="0 0 ${W} ${H}" role="img" aria-label="The elliptic curve y² = x³ − x">
  <defs>
    <linearGradient id="ecg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#c9b3ff"/><stop offset=".55" stop-color="#8f5fe0"/><stop offset="1" stop-color="#c8a96a"/>
    </linearGradient>
    <filter id="ecblur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
  </defs>
  <g class="ec-dots">${dots.join('')}</g>
  <g class="ec-axes"><path d="M0 ${oy}H${W}M${ox} 0V${H}"/></g>
  <path class="ec-glow" d="${oval} ${branch}" filter="url(#ecblur)"/>
  <path class="ec-curve" pathLength="1" d="${oval} ${branch}"/>
  <g class="ec-roots">${roots}</g>
  <text class="ec-label" x="${W - 22}" y="${H - 20}" text-anchor="end">y² = x³ − x</text>
</svg>`;
}

// ------------------------------- chrome -----------------------------------
function header(lang, root, active, otherHref) {
  const item = (key) =>
    `<li><a href="${pageHref(lang, root, PAGES[key])}"${active === key ? ' aria-current="page"' : ''}>${esc(t(nav[key], lang))}</a></li>`;
  const social = site.social
    .map((s) => `<a class="icon-link" href="${s.url}" aria-label="${esc(s.label)}"${isExternal(s.url) ? ' target="_blank" rel="me noopener"' : ''}>${icon(s.id)}</a>`)
    .join('');
  return `
<header class="site-header" id="site-header">
  <div class="header-inner">
    <a class="brand" href="${pageHref(lang, root, HOME)}" aria-label="${esc(t(site.name, lang))}">
      ${mark}<span class="brand-text">${esc(t(site.name, lang))}</span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>
        ${item('home')}
        ${item('projects')}
        ${item('research')}
        ${item('about')}
      </ul>
    </nav>
    <div class="header-actions">
      <div class="header-social">${social}</div>
      <a class="lang-switch" href="${otherHref}" title="${esc(t(nav.langSwitchTitle, lang))}" aria-label="${esc(t(nav.langSwitchTitle, lang))}" data-lang="${lang === 'en' ? 'zh' : 'en'}">${esc(t(nav.langSwitch, lang))}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${esc(t(nav.menu, lang))}"><span></span><span></span></button>
    </div>
  </div>
  <div class="scroll-progress" aria-hidden="true"><span></span></div>
</header>
<div class="mobile-menu" id="mobile-menu" hidden>
  <div class="mobile-menu-inner">
    <nav aria-label="Mobile">
      <ul>
        ${['home', 'projects', 'research', 'about'].map((k) => `<li><a href="${pageHref(lang, root, PAGES[k])}">${esc(t(nav[k], lang))}</a></li>`).join('')}
      </ul>
    </nav>
    <div class="mobile-menu-meta">
      <a href="${otherHref}">${esc(t(nav.langSwitch, lang))}</a>
      ${site.social.map((s) => `<a href="${s.url}"${isExternal(s.url) ? ' target="_blank" rel="me noopener"' : ''}>${esc(s.label)}</a>`).join('')}
    </div>
  </div>
</div>`;
}

function footer(lang, root) {
  const home = pageHref(lang, root, HOME);
  return `
<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <a class="footer-mark" href="${home}" aria-label="${esc(t(site.name, lang))}">${mark}</a>
      <p class="footer-name">${esc(t(site.name, lang))}</p>
      <p class="footer-tag hand">${esc(t(home.heroQuote, lang))}</p>
    </div>
    <div class="footer-cols">
      <div>
        <h2 class="footer-label">${esc(t(nav.menu, lang))}</h2>
        <ul>
          ${['home', 'projects', 'research', 'about'].map((k) => `<li><a href="${pageHref(lang, root, PAGES[k])}">${esc(t(nav[k], lang))}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <h2 class="footer-label">${esc(t(ui.links, lang))}</h2>
        <ul>
          ${bio.links.map((l) => `<li><a href="${l.url}"${isExternal(l.url) ? ' target="_blank" rel="me noopener"' : ''}>${esc(t(l.label, lang))}</a></li>`).join('')}
        </ul>
      </div>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>${esc(t(site.copyright, lang))}</p>
    <a class="to-top" href="#top">${esc(lang === 'zh' ? '回到顶部' : 'Back to top')} ${icon('arrow', 'up')}</a>
  </div>
</footer>`;
}

function layout({ lang, root, title, description, active, body, bodyClass = '', extraScripts = [], canonical, alternate, alt, image, schema = [] }) {
  const other = lang === 'en' ? 'zh' : 'en';
  const otherHref = `${root}${alt || (lang === 'en' ? 'cn/index.html' : 'index.html')}`;
  const ogImage = absUrl(image || 'images/Welcome2.jpeg');
  const locale = lang === 'zh' ? 'zh_CN' : 'en_US';
  const graph = [
    {
      '@type': 'Person',
      '@id': `${DOMAIN}/#person`,
      name: 'Zhengyuan Gao',
      alternateName: ['Cooper', '高政鸢', 'Cooper的清谈'],
      url: `${DOMAIN}/`,
      jobTitle: 'Artist and independent scholar',
      email: `mailto:${site.email}`,
      sameAs: bio.links.map((l) => l.url).filter((u) => /^https?:/.test(u)),
      knowsAbout: ['Contemporary art', 'Mysticism', 'Mathematics', 'Daoism', 'Political economy', 'Econometrics'],
    },
    {
      '@type': 'WebSite',
      '@id': `${DOMAIN}/#website`,
      url: `${DOMAIN}/`,
      name: t(site.name, lang),
      inLanguage: ['en', 'zh-Hans'],
      publisher: { '@id': `${DOMAIN}/#person` },
    },
    ...schema,
  ];
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="${lang === 'zh' ? 'zh-Hans' : 'en'}" class="no-js" data-lang="${lang}" data-root="${root}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="Cooper Zhengyuan Gao">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="theme-color" content="#0e0e11">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(t(site.name, lang))}">
  <meta property="og:locale" content="${locale}">
  <meta property="og:locale:alternate" content="${lang === 'zh' ? 'en_US' : 'zh_CN'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:alt" content="${esc(t(ART_ALT, lang))}">
  ${canonical ? `<meta property="og:url" content="${canonical}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ogImage}">
  ${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
  ${alternate ? `<link rel="alternate" hreflang="en" href="${alternate.en}">\n  <link rel="alternate" hreflang="zh-Hans" href="${alternate.zh}">\n  <link rel="alternate" hreflang="x-default" href="${alternate.en}">` : ''}
  <link rel="author" href="${pageHref(lang, root, PAGES.about)}">
  <link rel="sitemap" type="application/xml" title="Sitemap" href="${root}sitemap.xml">
  <link rel="icon" type="image/png" href="${root}images/favicon.png">
  <link rel="preload" as="font" type="font/woff2" href="${root}assets/fonts/poppins-400.woff2" crossorigin>
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body class="${bodyClass}" id="top">
  <a class="skip-link" href="#main">${esc(t(nav.skip, lang))}</a>
  ${header(lang, root, active, otherHref)}
  <main id="main">
${body}
  </main>
  ${footer(lang, root)}
  <div class="page-veil" aria-hidden="true"></div>
  <script src="${root}assets/js/site.js" defer></script>
${extraScripts.map((s) => `  <script src="${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}

// ------------------------------- sections ---------------------------------
function sectionHead(title, { count, action } = {}) {
  return `
    <header class="section-head" data-reveal>
      <h2 class="section-title" data-scramble>${esc(title)}</h2>
      ${count ? `<span class="section-count">${esc(count)}</span>` : ''}
      ${action ? `<a class="link-arrow" href="${action.href}">${esc(action.label)} ${icon('arrow')}</a>` : ''}
    </header>`;
}

function projectCard(p, lang, root, index, { big = false } = {}) {
  const url = projectUrl(p, lang);
  const ext = isExternal(url);
  const href = ext ? url : `${root}${url}`;
  const media = p.coverSvg === 'elliptic'
    ? `<div class="card-art">${ellipticSvg()}</div>`
    : img(root + p.cover, t(p.title, lang));
  return `
      <article class="card${big ? ' card--big' : ''}" data-reveal style="--delay:${(index % 6) * 60}ms" data-status="${p.status}">
        <a class="card-link" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>
          <div class="card-media">${media}<span class="card-index">${pad2(index + 1)}</span></div>
          <div class="card-body">
            <p class="card-meta">${esc(t(p.kind, lang))}<span class="sep">·</span>${esc(periodText(p, lang))}</p>
            <h3 class="card-title">${esc(t(p.title, lang))}</h3>
            ${p.summary ? `<p class="card-summary">${esc(t(p.summary, lang))}</p>` : ''}
            <span class="card-cta">${esc(ext ? t(ui.external, lang) : t(ui.openProject, lang))} ${icon(ext ? 'arrowUpRight' : 'arrow')}</span>
          </div>
        </a>
      </article>`;
}

function newsSection(lang, root) {
  const years = news
    .map(
      (y) => `
      <div class="timeline-row" data-reveal>
        <div class="timeline-year"><span class="hand"><time datetime="${esc(y.year)}">${esc(y.year)}</time></span></div>
        <ul class="news-list">
          ${y.items
            .map(
              (it) => `
          <li class="news-item">
            <p class="news-text">${esc(t(it.text, lang))}</p>
            <p class="news-links">${it.links
              .map((l) => {
                const ext = isExternal(l.url);
                const href = ext ? l.url : `${root}${l.url}`;
                return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(t(l.label, lang))}${ext ? icon('arrowUpRight', 'xs') : icon('arrow', 'xs')}</a>`;
              })
              .join('<span class="dot" aria-hidden="true">·</span>')}</p>
          </li>`
            )
            .join('')}
        </ul>
      </div>`
    )
    .join('');
  return `
  <section class="section section--news" id="news">
    <div class="container">
      ${sectionHead(t(ui.news, lang))}
      <div class="timeline">${years}</div>
    </div>
  </section>`;
}

function currentSection(lang, root) {
  const current = projects.filter((p) => p.status === 'current');
  const p = current[0];
  const href = projectUrl(p, lang);
  const hub = research.channels[0];
  const essays = essayList(p);
  return `
  <section class="section section--current" id="current">
    <div class="container">
      ${sectionHead(t(ui.current, lang), { count: pad2(current.length) })}
      <article class="feature" data-reveal>
        <a class="feature-media" href="${href}" target="_blank" rel="noopener" aria-label="${esc(t(p.title, lang))}">
          ${ellipticSvg()}
        </a>
        <div class="feature-body">
          <p class="eyebrow">${esc(t(p.kind, lang))}<span class="sep">·</span>${esc(periodText(p, lang))}</p>
          <h3 class="feature-title">${esc(t(p.title, lang))}<span class="feature-sub">${esc(p.title[lang === 'zh' ? 'en' : 'zh'])}</span></h3>
          <p class="feature-text">${esc(t(p.summary, lang))}</p>
          <div class="feature-essays">
            <h4>${esc(t(ui.recentEssays, lang))}</h4>
            <ul class="essay-list">${essays}</ul>
          </div>
          <div class="feature-actions">
            <a class="btn btn--primary" href="${href}" target="_blank" rel="noopener" data-magnetic>${esc(t(ui.readColumn, lang))} ${icon('arrowUpRight')}</a>
            <a class="btn btn--ghost" href="${hub.url}" target="_blank" rel="noopener" data-magnetic>${esc(t(hub.cta, lang))} ${icon('arrowUpRight')}</a>
          </div>
          <p class="feature-note">${liveBadge(lang)}<span>${esc(t(hub.title, lang))} — ${esc(t(hub.text, lang))}</span></p>
        </div>
      </article>
    </div>
  </section>`;
}

function pastSection(lang, root, { all = false } = {}) {
  const past = projects.filter((p) => p.status === 'past');
  const list = all ? projects : past;
  return `
  <section class="section section--past" id="past">
    <div class="container">
      ${sectionHead(t(ui.past, lang), {
        count: pad2(past.length),
        action: all ? null : { href: `${root}projects.html`, label: t(ui.viewAll, lang) },
      })}
      <div class="project-grid">${list.map((p, i) => projectCard(p, lang, root, i)).join('')}
      </div>
    </div>
  </section>`;
}

function hero(lang, root) {
  return `
  <section class="hero" data-hero>
    <div class="hero-media">
      ${img(root + home.heroImage, t(ART_ALT, lang), { eager: true, class: 'hero-image' })}
      <canvas class="hero-canvas" aria-hidden="true"></canvas>
      <div class="hero-scrim"></div>
    </div>
    <div class="container hero-content">
      <p class="hero-meta" data-reveal>${esc(t(home.heroMeta, lang))}</p>
      <h1 class="hero-title" data-scramble data-delay="200">${esc(t(home.heroTitle, lang))}</h1>
      <p class="hero-quote hand" data-reveal style="--delay:500ms">${esc(t(home.heroQuote, lang))}</p>
    </div>
    <a class="scroll-cue" href="#current" aria-label="${esc(t(ui.scroll, lang))}"><span>${esc(t(ui.scroll, lang))}</span><i></i></a>
  </section>`;
}

function pageHero({ image, title, eyebrow, lang, root, small = false, plain = false, lead = '', meta = '' }) {
  const media = plain
    ? `<canvas class="hero-canvas" aria-hidden="true"></canvas><div class="hero-scrim hero-scrim--plain"></div>`
    : `${img(root + image, t(ART_ALT, lang), { eager: true, class: 'hero-image' })}<div class="hero-scrim"></div>`;
  return `
  <section class="page-hero${small ? ' page-hero--small' : ''}${plain ? ' page-hero--plain' : ''}">
    <div class="hero-media">${media}</div>
    <div class="container page-hero-content">
      ${eyebrow ? `<p class="hero-meta" data-reveal>${eyebrow}</p>` : ''}
      <h1 class="page-title" data-scramble>${esc(title)}</h1>
      ${lead ? `<p class="page-lead" data-reveal style="--delay:250ms">${esc(lead)}</p>` : ''}
      ${meta ? `<p class="page-interests" data-reveal style="--delay:400ms">${meta}</p>` : ''}
    </div>
  </section>`;
}

const liveBadge = (lang) => `<span class="live"><i aria-hidden="true"></i>${esc(t(ui.live, lang))}</span>`;

function essayList(p) {
  return essaysOf(p)
    .map(
      (e, i) => `<li style="--delay:${i * 70}ms"><a href="${e.url}" target="_blank" rel="noopener"><span class="essay-n">${pad2(i + 1)}</span><span class="essay-t">${esc(e.title)}</span>${icon('arrowUpRight', 'xs')}</a></li>`
    )
    .join('');
}

/** One row of the publication / teaching index. */
function pubRow(item, lang, root, index) {
  const links = (item.links || [])
    .map((l) => {
      const ext = isExternal(l.url);
      const href = ext ? l.url : `${root}${l.url}`;
      return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(t(l.label, lang))}${icon(ext ? 'arrowUpRight' : 'download', 'xs')}</a>`;
    })
    .join('<span class="dot" aria-hidden="true">·</span>');
  return `
      <article class="pub" data-reveal style="--delay:${(index % 5) * 60}ms">
        <div class="pub-year hand">${item.year ? `<time datetime="${esc(item.year)}">${esc(item.year)}</time>` : ''}</div>
        <div class="pub-main">
          <h4 class="pub-title">${esc(t(item.title, lang))}${item.tag ? `<span class="pub-note">${esc(t(item.tag, lang))}</span>` : ''}</h4>
          <p class="pub-abstract">${esc(t(item.abstract, lang))}</p>
          <p class="pub-links">${links}</p>
        </div>
      </article>`;
}

function channelCard(c, lang, index) {
  return `
        <article class="channel" data-reveal style="--delay:${(index + 1) * 80}ms">
          <p class="eyebrow">${esc(t(c.kind, lang))}${c.live ? liveBadge(lang) : ''}</p>
          <h3 class="channel-title">${esc(t(c.title, lang))}</h3>
          <p class="channel-text">${esc(t(c.text, lang))}</p>
          <a class="card-cta" href="${c.url}" target="_blank" rel="noopener">${esc(t(c.cta, lang))} ${icon('arrowUpRight')}</a>
        </article>`;
}

function crosslink(href, label, title) {
  return `
      <a class="crosslink" href="${href}" data-reveal>
        <span class="crosslink-label">${esc(label)}</span>
        <strong class="crosslink-title">${esc(title)}</strong>
        ${icon('arrow')}
      </a>`;
}

/** Home-page teaser: the three tracks that live on the Writing & Research page. */
function researchTeaser(lang, root) {
  const hub = research.channels[0];
  const paper = research.papers[0];
  const course = research.teaching[0];
  const linkList = (item) =>
    item.links
      .map((l) => {
        const ext = isExternal(l.url);
        return `<a href="${ext ? l.url : root + l.url}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(t(l.label, lang))}${icon(ext ? 'arrowUpRight' : 'download', 'xs')}</a>`;
      })
      .join('<span class="dot" aria-hidden="true">·</span>');
  const card = (eyebrow, title, text, links) => `
        <article class="teaser-card" data-reveal>
          <p class="eyebrow">${eyebrow}</p>
          <h3 class="teaser-title">${esc(title)}</h3>
          <p class="teaser-text">${esc(text)}</p>
          <p class="pub-links">${links}</p>
        </article>`;
  return `
  <section class="section section--research" id="research">
    <div class="container">
      ${sectionHead(t(ui.research, lang), { action: { href: pageHref(lang, root, PAGES.research), label: t(ui.viewResearch, lang) } })}
      <div class="teaser-grid">
        ${card(
          `${esc(t(hub.kind, lang))}${liveBadge(lang)}`,
          t(hub.title, lang),
          t(hub.text, lang),
          `<a href="${hub.url}" target="_blank" rel="noopener">${esc(t(hub.cta, lang))}${icon('arrowUpRight', 'xs')}</a>`
        )}
        ${card(
          `${esc(t(ui.papers, lang))}<span class="sep">·</span>${esc(paper.year)}${paper.tag ? `<span class="pub-note">${esc(t(paper.tag, lang))}</span>` : ''}`,
          t(paper.title, lang),
          t(paper.abstract, lang),
          linkList(paper)
        )}
        ${card(
          `${esc(t(ui.teaching, lang))}<span class="sep">·</span>Project XXII`,
          t(course.title, lang),
          t(course.abstract, lang),
          linkList(course)
        )}
      </div>
    </div>
  </section>`;
}

// --------------------------------- pages ----------------------------------
function homePage(lang, root) {
  const body = `${hero(lang, root)}
${currentSection(lang, root)}
${newsSection(lang, root)}
${pastSection(lang, root)}
${researchTeaser(lang, root)}`;
  const canonical = `${DOMAIN}/${lang === 'zh' ? 'cn/' : ''}`;
  return layout({
    lang, root, active: 'home', body, bodyClass: 'page-home',
    title: t(site.title, lang), description: t(site.description, lang),
    canonical,
    alternate: { en: `${DOMAIN}/`, zh: `${DOMAIN}/cn/` },
    alt: lang === 'zh' ? 'index.html' : 'cn/index.html',
    schema: [{ '@type': 'ProfilePage', '@id': `${canonical}#page`, url: canonical, name: t(site.title, lang), inLanguage: lang === 'zh' ? 'zh-Hans' : 'en', isPartOf: { '@id': `${DOMAIN}/#website` }, mainEntity: { '@id': `${DOMAIN}/#person` } }],
    extraScripts: [`${root}assets/js/hero.js`],
  });
}

function projectsPage(lang, root) {
  const chips = [
    { id: 'all', label: t(ui.all, lang), n: projects.length },
    { id: 'current', label: t(ui.current, lang), n: projects.filter((p) => p.status === 'current').length },
    { id: 'past', label: t(ui.past, lang), n: projects.filter((p) => p.status === 'past').length },
  ];
  const cards = projects
    .map((p, i) => {
      const url = projectUrl(p, lang);
      const ext = isExternal(url);
      const href = ext ? url : `${root}${url}`;
      const media = p.coverSvg === 'elliptic' ? `<div class="card-art">${ellipticSvg()}</div>` : img(root + p.cover, t(p.title, lang));
      return `
      <article class="project-row" data-reveal data-status="${p.status}" style="--delay:${(i % 4) * 70}ms">
        <a class="project-row-link" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>
          <div class="project-row-media">${media}</div>
          <div class="project-row-body">
            <p class="card-meta">${esc(t(p.kind, lang))}<span class="sep">·</span>${esc(periodText(p, lang))}${p.status === 'current' ? `<span class="pill">${esc(t(ui.ongoing, lang))}</span>` : ''}</p>
            <h2 class="project-row-title">${esc(t(p.title, lang))}</h2>
            <p class="project-row-text">${esc(t(p.description || p.summary, lang))}</p>
            <span class="card-cta">${esc(ext ? t(ui.external, lang) : t(ui.openProject, lang))} ${icon(ext ? 'arrowUpRight' : 'arrow')}</span>
          </div>
        </a>
      </article>`;
    })
    .join('');

  const body = `${pageHero({ image: home.pages.projectsHero, title: t(home.pages.projectsTitle, lang), lang, root, small: true })}
  <section class="section">
    <div class="container">
      <div class="filters" role="tablist" aria-label="Filter projects" data-reveal>
        ${chips.map((c, i) => `<button class="chip" type="button" role="tab" aria-pressed="${i === 0}" data-filter="${c.id}">${esc(c.label)}<span>${pad2(c.n)}</span></button>`).join('')}
      </div>
      <div class="project-rows" data-filter-target>${cards}
      </div>
      ${crosslink(pageHref(lang, root, PAGES.research), t(ui.alsoResearch, lang), t(nav.research, lang))}
    </div>
  </section>`;
  const canonical = `${DOMAIN}/${lang === 'zh' ? 'cn/' : ''}projects.html`;
  const list = projects.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'CreativeWork',
      name: t(p.title, lang),
      description: t(p.summary, lang) || undefined,
      url: absUrl(projectUrl(p, lang)),
      image: p.cover ? absUrl(p.cover) : undefined,
      creator: { '@id': `${DOMAIN}/#person` },
    },
  }));
  return layout({
    lang, root, active: 'projects', body, bodyClass: 'page-projects',
    title: `${t(home.pages.projectsTitle, lang)} — ${t(site.name, lang)}`,
    description: t(site.description, lang),
    canonical,
    alternate: { en: `${DOMAIN}/projects.html`, zh: `${DOMAIN}/cn/projects.html` },
    alt: lang === 'zh' ? 'projects.html' : 'cn/projects.html',
    image: home.pages.projectsHero,
    schema: [{ '@type': 'CollectionPage', '@id': `${canonical}#page`, url: canonical, name: t(home.pages.projectsTitle, lang), inLanguage: lang === 'zh' ? 'zh-Hans' : 'en', isPartOf: { '@id': `${DOMAIN}/#website` }, mainEntity: { '@type': 'ItemList', itemListElement: list } }],
  });
}

function aboutPage(lang, root) {
  const sections = bio.sections
    .map(
      (s, i) => `
      <section class="bio-section" data-reveal style="--delay:${i * 60}ms">
        <h2><span class="bio-n">${pad2(i + 1)}</span>${esc(t(s.title, lang))}</h2>
        <p>${esc(t(s.body, lang))}</p>
      </section>`
    )
    .join('');
  const positions = `
      <section class="bio-section bio-section--positions" data-reveal>
        <h2><span class="bio-n">${pad2(bio.sections.length + 1)}</span>${esc(t(ui.positions, lang))}</h2>
        <ul class="positions">
          ${bio.positions.map((p) => `<li><span class="pos-period hand">${esc(t(p.period, lang))}</span><span class="pos-role">${esc(t(p.role, lang))}</span></li>`).join('')}
        </ul>
      </section>`;
  const cvHref = isExternal(bio.cv) ? bio.cv : `${root}${bio.cv}`;
  const canonical = `${DOMAIN}/${lang === 'zh' ? 'cn/' : ''}about.html`;
  const body = `${pageHero({ image: home.pages.aboutHero, title: t(home.pages.aboutTitle, lang), lang, root, small: true })}
  <section class="section">
    <div class="container bio">
      <div class="bio-body">${sections}${positions}</div>
      <aside class="bio-aside" data-reveal>
        <div class="aside-card">
          <h2>${esc(t(ui.cv, lang))}</h2>
          <a class="btn btn--ghost" href="${cvHref}" target="_blank" rel="noopener" data-magnetic>${icon('download')} ${esc(t(ui.cvDownload, lang))}</a>
        </div>
        <div class="aside-card">
          <h2>${esc(t(ui.links, lang))}</h2>
          <ul class="aside-links">
            ${bio.links.map((l) => `<li><a href="${l.url}"${isExternal(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(t(l.label, lang))}${icon('arrowUpRight', 'xs')}</a></li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>
  </section>`;
  return layout({
    lang, root, active: 'about', body, bodyClass: 'page-about',
    title: `${t(home.pages.aboutTitle, lang)} — ${t(site.name, lang)}`,
    description: t(site.description, lang),
    canonical,
    alternate: { en: `${DOMAIN}/about.html`, zh: `${DOMAIN}/cn/about.html` },
    alt: lang === 'zh' ? 'about.html' : 'cn/about.html',
    image: home.pages.aboutHero,
    schema: [{ '@type': 'ProfilePage', '@id': `${canonical}#page`, url: canonical, name: t(home.pages.aboutTitle, lang), inLanguage: lang === 'zh' ? 'zh-Hans' : 'en', isPartOf: { '@id': `${DOMAIN}/#website` }, mainEntity: { '@id': `${DOMAIN}/#person` } }],
  });
}

function researchPage(lang, root) {
  const column = projects.find((p) => p.slug === 'math-mysticism');
  const columnHref = projectUrl(column, lang);
  const channels = research.channels.map((c, i) => channelCard(c, lang, i)).join('');
  const meta = `<span class="meta-label">${esc(t(ui.interests, lang))}</span>${esc(t(research.interests, lang))}`;
  const body = `${pageHero({
    title: t(home.pages.researchTitle, lang), lang, root, small: true, plain: true,
    lead: t(research.lead, lang), meta,
  })}
  <section class="section" id="writing">
    <div class="container">
      ${sectionHead(t(ui.writing, lang))}
      <div class="channels">
        <article class="channel channel--wide" data-reveal>
          <p class="eyebrow">${esc(t(column.kind, lang))}<span class="sep">·</span>${esc(periodText(column, lang))}${liveBadge(lang)}</p>
          <h3 class="channel-title">${esc(t(column.title, lang))}<span class="feature-sub">${esc(column.title[lang === 'zh' ? 'en' : 'zh'])}</span></h3>
          <p class="channel-text">${esc(t(column.summary, lang))}</p>
          <div class="feature-essays">
            <h4>${esc(t(ui.recentEssays, lang))}</h4>
            <ul class="essay-list">${essayList(column)}</ul>
          </div>
          <a class="card-cta" href="${columnHref}" target="_blank" rel="noopener">${esc(t(ui.readColumn, lang))} ${icon('arrowUpRight')}</a>
        </article>
        <div class="channel-stack">${channels}</div>
      </div>
    </div>
  </section>
  <section class="section section--news" id="research">
    <div class="container">
      ${sectionHead(t(ui.researchPapers, lang), { count: pad2(research.papers.length) })}
      <p class="papers-note" data-reveal>${esc(t(research.papersNote, lang))}</p>
      <div class="pub-list">${research.papers.map((it, i) => pubRow(it, lang, root, i)).join('')}
      </div>
    </div>
  </section>
  <section class="section" id="teaching">
    <div class="container">
      ${sectionHead(t(ui.teaching, lang))}
      <div class="pub-list">${research.teaching.map((it, i) => pubRow(it, lang, root, i)).join('')}
      </div>
      ${crosslink(pageHref(lang, root, PAGES.projects), t(ui.alsoProjects, lang), t(nav.projects, lang))}
    </div>
  </section>`;
  const canonical = `${DOMAIN}/${lang === 'zh' ? 'cn/' : ''}research.html`;
  const articles = research.papers.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'ScholarlyArticle',
      headline: t(it.title, lang),
      abstract: t(it.abstract, lang),
      datePublished: it.year || undefined,
      inLanguage: it.tag && it.tag.en === 'in Chinese' ? 'zh' : 'en',
      url: it.links && it.links[0] ? absUrl(it.links[0].url) : undefined,
      author: { '@id': `${DOMAIN}/#person` },
    },
  }));
  return layout({
    lang, root, active: 'research', body, bodyClass: 'page-research',
    title: `${t(home.pages.researchTitle, lang)} — ${t(site.name, lang)}`,
    description: t(research.lead, lang),
    canonical,
    alternate: { en: `${DOMAIN}/research.html`, zh: `${DOMAIN}/cn/research.html` },
    alt: lang === 'zh' ? 'research.html' : 'cn/research.html',
    schema: [{ '@type': 'CollectionPage', '@id': `${canonical}#page`, url: canonical, name: t(home.pages.researchTitle, lang), inLanguage: lang === 'zh' ? 'zh-Hans' : 'en', isPartOf: { '@id': `${DOMAIN}/#website` }, mainEntity: { '@type': 'ItemList', itemListElement: articles } }],
    extraScripts: [`${root}assets/js/hero.js`],
  });
}

function galleryFigure(item, index, root = '') {
  const caption = item.caption ? `<figcaption>${esc(item.caption)}${item.link ? ` <a class="fig-link" href="${item.link.url}" target="_blank" rel="noopener">${esc(item.link.label)} ${icon('arrowUpRight', 'xs')}</a>` : ''}</figcaption>` : '';
  const note = item.note ? `<details class="fig-note"><summary>Description</summary><p>${esc(item.note)}</p></details>` : '';
  let media;
  if (item.video) {
    media = `<video class="work-video" controls playsinline preload="metadata"${item.poster ? ` poster="${root}${item.poster}"` : ''}><source src="${root}${item.video}" type="video/mp4"></video>`;
  } else {
    const src = root + item.src;
    const d = imageSize(item.src);
    media = `<button class="work-media" type="button" data-lightbox-item data-full="${src}" data-caption="${esc(item.caption || '')}" aria-label="${esc(item.caption || `Image ${index + 1}`)}">${img(src, item.caption || '', { style: d ? `aspect-ratio:${d.w}/${d.h}` : '' })}<span class="zoom-hint">${icon('arrowUpRight')}</span></button>`;
  }
  return `
        <figure class="work" data-reveal>${media}${caption}${note}</figure>`;
}

function projectPage(p, lang, root, prev, next) {
  let content = '';
  if (p.layout === 'trigram') {
    content = `
      <div class="trigram-grid">
        ${p.movements
          .map(
            (m, i) => `
        <a class="trigram-card" href="${root}project/cosmos/${m.id}.html" data-reveal style="--delay:${(i % 4) * 70}ms">
          <div class="trigram-media">${img(root + m.cover, `${m.name} — ${m.title}`, { style: 'aspect-ratio:3/2' })}</div>
          <div class="trigram-body">
            <span class="trigram-glyph">${m.glyph}</span>
            <div>
              <h3>${esc(m.title)}</h3>
              <p>${esc(m.name)} · ${esc(m.titleZh)}</p>
            </div>
          </div>
        </a>`
          )
          .join('')}
      </div>`;
  } else {
    const cls = p.layout === 'stage' ? 'gallery gallery--stage' : `gallery gallery--grid cols-${p.columns || 3}`;
    content = `
      <div class="${cls}" data-lightbox>
        ${p.gallery.map((item, i) => galleryFigure(item, i, root)).join('')}
      </div>`;
  }

  const body = `
  <article class="project">
    <header class="page-hero page-hero--project">
      <div class="hero-media">
        ${img(root + (p.hero || p.cover), t(ART_ALT, lang), { eager: true, class: 'hero-image' })}
        <div class="hero-scrim"></div>
      </div>
      <div class="container page-hero-content">
        <p class="hero-meta" data-reveal><a href="${root}projects.html">${esc(t(nav.projects, lang))}</a><span class="sep">/</span>${esc(t(p.kind, lang))}</p>
        <h1 class="page-title" data-scramble>${esc(t(p.title, lang))}</h1>
        <p class="project-period hand" data-reveal style="--delay:300ms">${esc(periodText(p, lang))}</p>
      </div>
    </header>
    <section class="section">
      <div class="container">
        ${p.description ? `<p class="project-lead" data-reveal>${esc(t(p.description, lang))}</p>` : ''}
        ${p.note ? `<p class="project-note" data-reveal>${esc(t(p.note, lang))}</p>` : ''}
        ${content}
        <p class="gallery-hint">${esc(t(ui.galleryHint, lang))}</p>
      </div>
    </section>
    <nav class="project-nav container" aria-label="Project navigation">
      <a class="project-nav-link prev" href="${root}${prev.page}"><span>${esc(t(ui.prev, lang))}</span><strong>${esc(t(prev.title, lang))}</strong></a>
      <a class="project-nav-link next" href="${root}${next.page}"><span>${esc(t(ui.next, lang))}</span><strong>${esc(t(next.title, lang))}</strong></a>
    </nav>
  </article>`;
  return layout({
    lang, root, active: 'projects', body, bodyClass: 'page-project',
    title: `${t(p.title, lang)} — ${t(site.name, lang)}`,
    description: t(p.summary, lang) || t(site.description, lang),
    canonical: `${DOMAIN}/${p.page}`,
    alt: 'cn/projects.html',
    image: p.hero || p.cover,
    schema: [
      {
        '@type': 'VisualArtwork',
        '@id': `${DOMAIN}/${p.page}#artwork`,
        name: t(p.title, lang),
        description: t(p.description || p.summary, lang) || undefined,
        image: absUrl(p.hero || p.cover),
        artMedium: t(p.kind, lang),
        dateCreated: t(p.period, lang),
        url: `${DOMAIN}/${p.page}`,
        creator: { '@id': `${DOMAIN}/#person` },
      },
    ],
  });
}

function sketchPage(p, m, prev, next) {
  const root = '../../';
  const url = `${DOMAIN}/project/cosmos/${m.id}.html`;
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: `${m.title} · ${m.glyph} — The Cosmic Ricercar`,
    description: `${m.title} (${m.titleZh}) — a movement of The Cosmic Ricercar, a generative work by Cooper (Zhengyuan Gao).`,
    artMedium: 'Generative art (p5.js)',
    image: absUrl(m.cover),
    url,
    creator: { '@type': 'Person', name: 'Zhengyuan Gao', url: `${DOMAIN}/` },
  }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(m.title)} · ${m.glyph} — The Cosmic Ricercar</title>
  <meta name="description" content="${esc(m.title)} (${esc(m.titleZh)}) — a movement of The Cosmic Ricercar, a generative work by Cooper (Zhengyuan Gao).">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0e0e11">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(m.title)} · ${m.glyph} — The Cosmic Ricercar">
  <meta property="og:description" content="${esc(m.title)} (${esc(m.titleZh)}) — a movement of The Cosmic Ricercar.">
  <meta property="og:image" content="${absUrl(m.cover)}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/png" href="${root}images/favicon.png">
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="application/ld+json">${schema}</script>
</head>
<body class="page-sketch" id="top">
  <a class="skip-link" href="#sketch-nav">Skip to navigation</a>
  <div id="myCanvasContainer1" class="sketch-canvas" aria-label="${esc(m.title)} — generative animation"></div>
  <div class="sketch-hud" id="sketch-nav">
    <a class="sketch-back" href="${root}project/cosmos.html">${icon('arrowLeft')} The Cosmic Ricercar</a>
    <div class="sketch-title">
      <span class="sketch-glyph">${m.glyph}</span>
      <span class="sketch-name">${esc(m.name)}</span>
      <span class="sketch-sub">${esc(m.title)} · ${esc(m.titleZh)}</span>
    </div>
    <nav class="sketch-nav" aria-label="Movements">
      <a href="${prev.id}.html" aria-label="Previous: ${esc(prev.title)}">${icon('arrowLeft')}</a>
      <a href="${next.id}.html" aria-label="Next: ${esc(next.title)}">${icon('arrow')}</a>
    </nav>
  </div>
  <script src="${root}assets/vendor/p5.min.js"></script>
  <script src="${root}js/cosmos/${m.id}.js"></script>
</body>
</html>
`;
}

function videoPage() {
  const root = '../';
  const url = `${DOMAIN}/project/residencyvideo.html`;
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: residencyVideo.title.en,
    description: residencyVideo.title.en,
    thumbnailUrl: absUrl(residencyVideo.poster),
    contentUrl: absUrl(residencyVideo.src),
    url,
    creator: { '@type': 'Person', name: 'Zhengyuan Gao', url: `${DOMAIN}/` },
  }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(residencyVideo.title.en)} — Cooper</title>
  <meta name="description" content="${esc(residencyVideo.title.en)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#0e0e11">
  <meta property="og:type" content="video.other">
  <meta property="og:title" content="${esc(residencyVideo.title.en)}">
  <meta property="og:image" content="${absUrl(residencyVideo.poster)}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  <link rel="icon" type="image/png" href="${root}images/favicon.png">
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="application/ld+json">${schema}</script>
</head>
<body class="page-video" id="top">
  <div class="video-stage">
    <video id="video" playsinline preload="metadata" poster="${root}${residencyVideo.poster}">
      <source src="${root}${residencyVideo.src}" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <div class="video-hud">
      <a class="sketch-back" href="${root}index.html">${icon('arrowLeft')} Home</a>
      <p class="video-title">${esc(residencyVideo.title.en)}</p>
      <button class="video-play" id="playPause" type="button" aria-label="Play or pause">▶</button>
      <input id="progress" class="video-progress" type="range" value="0" min="0" max="100" step="0.1" aria-label="Seek">
      <input id="volume" class="video-volume" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="Volume">
    </div>
  </div>
  <script src="${root}assets/js/video.js"></script>
</body>
</html>
`;
}

function notFoundPage() {
  const root = '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 — Cooper</title>
  <meta name="robots" content="noindex">
  <link rel="icon" type="image/png" href="${root}images/favicon.png">
  <link rel="stylesheet" href="${root}assets/css/site.css">
</head>
<body class="page-404">
  <main class="nf">
    <p class="nf-code hand">404</p>
    <h1>${esc(t(ui.notFoundTitle, 'en'))}</h1>
    <a class="btn btn--primary" href="${root}index.html">${esc(t(ui.notFoundLink, 'en'))} ${icon('arrow')}</a>
  </main>
</body>
</html>
`;
}

function stub(target, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=${target}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${DOMAIN}/${target}">
<title>${esc(title)}</title>
<script>location.replace(${JSON.stringify(target)});</script>
</head>
<body>
<p>This page has moved to <a href="${target}">${target}</a>.</p>
</body>
</html>
`;
}

// --------------------------------- write ----------------------------------
const written = [];
function write(rel, content) {
  const abs = join(ROOT, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
  written.push(rel);
}

const detailProjects = projects.filter((p) => p.page);
const pagesForSitemap = [];

write('index.html', homePage('en', ''));
write('cn/index.html', homePage('zh', '../'));
write('projects.html', projectsPage('en', ''));
write('cn/projects.html', projectsPage('zh', '../'));
write('research.html', researchPage('en', ''));
write('cn/research.html', researchPage('zh', '../'));
write('about.html', aboutPage('en', ''));
write('cn/about.html', aboutPage('zh', '../'));

for (const p of detailProjects) {
  const i = detailProjects.indexOf(p);
  const prev = detailProjects[(i - 1 + detailProjects.length) % detailProjects.length];
  const next = detailProjects[(i + 1) % detailProjects.length];
  write(p.page, projectPage(p, 'en', '../', prev, next));
  pagesForSitemap.push(p.page);
}
pagesForSitemap.push('project/residencyvideo.html');

const cosmos = projects.find((p) => p.slug === 'cosmos');
cosmos.movements.forEach((m, i) => {
  const prev = cosmos.movements[(i - 1 + 8) % 8];
  const next = cosmos.movements[(i + 1) % 8];
  write(`project/cosmos/${m.id}.html`, sketchPage(cosmos, m, prev, next));
  pagesForSitemap.push(`project/cosmos/${m.id}.html`);
});
write('project/residencyvideo.html', videoPage());
write('404.html', notFoundPage());

// legacy URLs (GitHub Pages has no redirect rules; Cloudflare uses _redirects)
write('cv.html', stub('about.html', 'Bio & Links'));
write('artworks.html', stub('projects.html', 'Projects'));
write('cn/cv.html', stub('about.html', '介绍 & 链接'));
write('cn/artworks.html', stub('projects.html', '项目'));

// keep the Google site-verification file from the previous site
const verify = join(ROOT, 'google7e5f26f870247890.html');
if (!existsSync(verify)) {
  const old = '/Users/dino/Downloads/cooper-atelier.github.io-main/google7e5f26f870247890.html';
  if (existsSync(old)) copyFileSync(old, verify);
}

write('.nojekyll', '');
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`);

// --- sitemap.xml -------------------------------------------------------------
// Notes on why it looks like this (Google ignores changefreq/priority, and a
// lastmod that is identical on every URL gets discarded as untrustworthy):
//   * no <changefreq> / <priority> — ignored by Google, pure noise;
//   * <lastmod> = date of the last commit that touched the generated file
//     (falls back to today only when the file has uncommitted changes, and to
//     the file mtime outside a git checkout);
//   * <loc> always uses the canonical form, so `cn/index.html` is emitted as
//     `cn/` to match the canonical / hreflang target declared in the page;
//   * translated pairs carry xhtml:link alternates (en / zh-Hans / x-default).
function sitemapLastmod(rel) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', rel], { cwd: ROOT, encoding: 'utf8' }).trim();
    if (dirty) return today;
    const dated = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], { cwd: ROOT, encoding: 'utf8' }).trim();
    if (dated) return dated;
  } catch {
    /* not a git checkout — fall through to the file mtime */
  }
  const abs = join(ROOT, rel);
  return existsSync(abs) ? statSync(abs).mtime.toISOString().slice(0, 10) : today;
}

// canonical path (relative to DOMAIN, no leading slash) → source file
const sitemapSource = new Map([
  ['', 'index.html'],
  ['projects.html', 'projects.html'],
  ['research.html', 'research.html'],
  ['about.html', 'about.html'],
  ['cn/', 'cn/index.html'],
  ['cn/projects.html', 'cn/projects.html'],
  ['cn/research.html', 'cn/research.html'],
  ['cn/about.html', 'cn/about.html'],
  ...pagesForSitemap.map((f) => [f, f]),
]);

const alternatesFor = new Map([
  ['', 'cn/'], ['projects.html', 'cn/projects.html'], ['research.html', 'cn/research.html'], ['about.html', 'cn/about.html'],
].flatMap(([en, zh]) => [[en, { en, zh }], [zh, { en, zh }]]));

const sitemapEntries = [...sitemapSource.entries()].map(([loc, file]) => {
  const url = `${DOMAIN}/${loc}`;
  const lines = [`    <loc>${url}</loc>`, `    <lastmod>${sitemapLastmod(file)}</lastmod>`];
  const alt = alternatesFor.get(loc);
  if (alt) {
    lines.push(
      `    <xhtml:link rel="alternate" hreflang="en" href="${DOMAIN}/${alt.en}"/>`,
      `    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${DOMAIN}/${alt.zh}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${DOMAIN}/${alt.en}"/>`,
    );
  }
  return `  <url>\n${lines.join('\n')}\n  </url>`;
});

write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapEntries.join('\n')}\n</urlset>\n`,
);

write('_headers', `# Cloudflare Pages headers (ignored by GitHub Pages)
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/images/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=86400

/files/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/*.html
  Cache-Control: public, max-age=0, must-revalidate
`);

write('_redirects', `# Cloudflare Pages redirects (GitHub Pages uses the stub HTML files instead)
/cv.html            /about.html            301
/artworks.html      /projects.html         301
/cn/cv.html         /cn/about.html         301
/cn/artworks.html   /cn/projects.html      301
/cn/project/*       /project/:splat        301
`);

const missing = [];
for (const p of projects) {
  for (const src of [p.cover, p.hero, ...(p.gallery || []).flatMap((g) => [g.src, g.video, g.poster]), ...(p.movements || []).map((m) => m.cover)].filter(Boolean)) {
    if (!existsSync(join(ROOT, src))) missing.push(src);
  }
}

// verify every local reference emitted in the generated HTML
for (const rel of written.filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(join(ROOT, rel), 'utf8');
  const dir = dirname(rel);
  for (const m of html.matchAll(/(?:src|href|data-full|poster)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|data:|#|\/\/)/.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!existsSync(join(ROOT, dir, clean))) missing.push(`${rel} → ${ref}`);
  }
}

console.log(`built ${written.length} files`);
if (missing.length) {
  console.warn('missing assets:\n  ' + missing.join('\n  '));
  process.exitCode = 1;
}
