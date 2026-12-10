#!/usr/bin/env node
// ---------------------------------------------------------------------------
//  Sync the "Mathematical Mysticism" Zhihu column into content/zhihu.json
//
//  Zhihu blocks datacenter IPs (403 + x-zse-96 signing), so this is meant to be
//  run LOCALLY, on your own machine, with your own logged-in cookies.  Then:
//
//      node tools/sync-zhihu.mjs     # or: npm run sync
//      node tools/build.mjs          # or: npm run build
//      git add -A && git commit -m "sync zhihu" && git push
//
//  GitHub Pages / Cloudflare Pages then redeploy on their own.
//
//  Cookie: paste the whole `Cookie:` request header from a logged-in zhihu.com
//  request (DevTools → Network → any /api/v4 request → Request Headers)
//  into a file named `.zhihu-cookie` in the repo root (git-ignored),
//  or export it as ZHIHU_COOKIE.
//
//  Usage:
//    node tools/sync-zhihu.mjs                     fetch the column page
//    node tools/sync-zhihu.mjs --from-html page.html
//                                                  parse a page saved from your
//                                                  browser (column page → ⌘S)
//    node tools/sync-zhihu.mjs --limit 10          keep more entries
//    node tools/sync-zhihu.mjs --check             exit 1 if new essays exist
// ---------------------------------------------------------------------------

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'content', 'zhihu.json');
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// ------------------------------- args --------------------------------------
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const LIMIT = Number(opt('limit', '8'));
const FROM_HTML = opt('from-html', null);
const CHECK = flag('check');

// --------------------------- where the column is ---------------------------
const siteSrc = readFileSync(join(ROOT, 'content', 'site.mjs'), 'utf8');
const m = siteSrc.match(/slug:\s*'math-mysticism'[\s\S]{0,2000}?href:\s*'([^']+)'/);
if (!m) {
  console.error('✗ 在 content/site.mjs 里找不到 math-mysticism 的 href');
  process.exit(1);
}
const columnUrl = m[1];
const columnId = (columnUrl.match(/c_\d+/) || [])[0];
if (!columnId) {
  console.error(`✗ 无法从 ${columnUrl} 解析专栏 id（期望形如 c_2080690586630230647）`);
  process.exit(1);
}
const pageUrl = `https://www.zhihu.com/column/${columnId}`;

// ------------------------------- cookies -----------------------------------
function loadCookie() {
  if (process.env.ZHIHU_COOKIE) return process.env.ZHIHU_COOKIE.trim();
  const file = join(ROOT, '.zhihu-cookie');
  if (existsSync(file)) return readFileSync(file, 'utf8').trim();
  return '';
}

// ------------------------------- fetch -------------------------------------
async function fetchPage() {
  const cookie = loadCookie();
  if (!cookie) {
    console.error(
      [
        '✗ 没有 cookie，知乎会返回 403。两种办法任选其一：',
        '',
        '  A. 把登录知乎后的 Cookie 请求头存到 .zhihu-cookie：',
        '     1. 浏览器打开 https://www.zhihu.com 并确认已登录',
        '     2. DevTools → Network → 任选一条 /api/v4 请求 → Headers →',
        '        复制 Request Headers 里 Cookie: 后面的整串内容',
        '     3. 粘贴到仓库根目录的 .zhihu-cookie 文件（单行）',
        '',
        '  B. 不用 cookie：浏览器里打开专栏页 → ⌘S 保存为 HTML → ',
        `     node tools/sync-zhihu.mjs --from-html ~/Downloads/${columnId}.html`,
      ].join('\n')
    );
    process.exit(1);
  }
  const res = await fetch(pageUrl, {
    headers: {
      'user-agent': UA,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      cookie,
      referer: 'https://www.zhihu.com/',
    },
    redirect: 'follow',
  });
  if (!res.ok) {
    console.error(`✗ 知乎返回 ${res.status}。cookie 可能过期（重新复制一份），或换 --from-html 模式。`);
    process.exit(1);
  }
  return res.text();
}

// ---------------------------- extract articles -----------------------------
function initialData(html) {
  const hit = html.match(/<script[^>]+id="js-initialData"[^>]*>([\s\S]*?)<\/script>/);
  if (!hit) return null;
  try {
    return { json: JSON.parse(hit[1]), raw: hit[1] };
  } catch {
    return null;
  }
}

/** Any object that carries an article title + a /articles/<digits> url. */
function collect(node, out, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 14) return;
  if (Array.isArray(node)) {
    for (const n of node) collect(n, out, depth + 1);
    return;
  }
  const id = typeof node.url === 'string' ? (node.url.match(/\/articles\/(\d+)/) || [])[1] : null;
  if (id && typeof node.title === 'string' && node.title.trim()) {
    out.push({
      id,
      title: node.title.replace(/\s+/g, ' ').trim(),
      created: Number(node.created) || 0,
      url: `https://zhuanlan.zhihu.com/p/${id}`,
    });
  }
  for (const v of Object.values(node)) collect(v, out, depth + 1);
}

function parse(html) {
  const data = initialData(html);
  if (!data) {
    console.error('✗ 页面里没有 js-initialData —— 大概是知乎的验证页/登录墙。');
    console.error('  用浏览器登录后打开', pageUrl, '，确认能看到文章列表，再保存 HTML 或更新 cookie。');
    process.exit(1);
  }
  const found = [];
  collect(data.json, found);

  const byId = new Map();
  for (const a of found) if (!byId.has(a.id)) byId.set(a.id, a);

  const countMatch = data.raw.match(/"articlesCount":(\d+)/);
  const articlesCount = countMatch ? Number(countMatch[1]) : null;

  const essays = [...byId.values()]
    .sort((a, b) => b.created - a.created)
    .slice(0, LIMIT)
    .map(({ title, url }) => ({ title, url }));

  if (!essays.length) {
    console.error('✗ 解析到 0 篇文章。知乎可能改了页面结构；可以先用 --from-html 手工核对。');
    process.exit(1);
  }
  return { essays, total: articlesCount };
}

// -------------------------------- main -------------------------------------
const html = FROM_HTML
  ? readFileSync(resolve(FROM_HTML), 'utf8')
  : await fetchPage();
const { essays, total } = parse(html);

let prev = { essays: [], total: null };
if (existsSync(OUT)) {
  try {
    prev = JSON.parse(readFileSync(OUT, 'utf8'));
  } catch {
    /* ignore corrupt file, overwrite below */
  }
}
const prevUrls = new Set((prev.essays || []).map((e) => e.url));
const fresh = essays.filter((e) => !prevUrls.has(e.url));

if (CHECK) {
  if (fresh.length) {
    console.log(`有新文章 ${fresh.length} 篇：`);
    for (const e of fresh) console.log(`  · ${e.title}\n    ${e.url}`);
    process.exit(1);
  }
  console.log('✓ 没有新文章');
  process.exit(0);
}

writeFileSync(
  OUT,
  JSON.stringify(
    {
      _comment: '由 tools/sync-zhihu.mjs 自动生成，请勿手改。改标题/顺序请改 content/site.mjs 里的后备列表。',
      source: pageUrl,
      syncedAt: new Date().toISOString(),
      total: total ?? prev.total ?? essays.length,
      essays,
    },
    null,
    2
  ) + '\n'
);

console.log(`✓ 写入 content/zhihu.json（${essays.length} 篇，专栏共 ${total ?? prev.total ?? '?'} 篇）`);
if (fresh.length) {
  console.log(`  新增 ${fresh.length} 篇：`);
  for (const e of fresh) console.log(`   · ${e.title}`);
} else {
  console.log('  没有新文章，只是刷新了时间戳。');
}
console.log('\n下一步：node tools/build.mjs && git add -A && git commit -m "sync zhihu" && git push');
