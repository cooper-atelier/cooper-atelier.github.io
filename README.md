# Cooper — Zhengyuan Gao · 个人主页（重设计版）

静态网站，无框架、无构建依赖。生成后的 HTML 直接放在仓库根目录，
**GitHub Pages** 与 **Cloudflare Pages** 都可以原样托管。

```
.
├── index.html  projects.html  research.html  about.html  404.html   ← 生成的文件（不要手改）
├── cn/                                            ← 中文版页面（生成）
├── project/                                       ← 项目详情页（生成）
├── images/                                        ← 作品图片与视频
├── files/                                         ← 简历与论文 PDF（本地托管，不依赖旧学术站）
├── js/cosmos/                                     ← The Cosmic Ricercar 的 8 个 p5.js sketch
├── assets/
│   ├── css/site.css                               ← 全部样式
│   ├── js/site.js                                 ← 交互（导航、滚动显现、筛选、灯箱、过渡）
│   ├── js/hero.js                                 ← WebGL 生成层（Weierstrass ℘ 的双周期网格）
│   ├── js/video.js                                ← 驻留采访视频页播放器
│   ├── fonts/                                     ← 自托管字体（Poppins / Nothing You Could Do）
│   └── vendor/p5.min.js                           ← 自托管 p5.js 1.6.0
├── content/site.mjs                               ← ★ 所有文字内容（英文 + 中文）都在这里
├── content/zhihu.json                             ← 可选：知乎专栏同步结果（自动生成，见下）
├── tools/build.mjs                                ← 生成器（纯 Node，无依赖）
├── tools/sync-zhihu.mjs                           ← 知乎专栏同步脚本（本地跑，见下）
├── _headers  _redirects  .nojekyll                ← 托管平台配置
└── DEPLOY.md                                      ← 部署说明
```

## 改内容

只改 `content/site.mjs`，然后重新生成：

```bash
node tools/build.mjs        # 或 npm run build
```

常用改动：

| 想做的事 | 改哪里 |
| --- | --- |
| 新增／修改项目、调整 Current / Past | `projects` 数组（`status: 'current' \| 'past'`） |
| 更新「数学神秘主义」专栏的近期文章 | 先 `npm run sync`（见下），失败时再手动改 `projects` → `slug: 'math-mysticism'` → `essays` |
| 论文（已发表与未发表同一栏） | `research` → `papers`；`tag` 标注「未发表 / arXiv / PhilArchive / 中文」，不写就是期刊论文 |
| 教学材料 | `research` → `teaching` |
| 知识库、微信随笔系列的卡片文案 | `research` → `channels` |
| 任职经历 | `bio` → `positions` |
| 新增消息 | `news` 数组 |
| 修改简介、链接、简历 | `bio`（`cv` 指向 `files/Cooper_ArtCV.pdf`） |
| 导航、按钮等界面文案 | `nav`、`ui` |

生成器会检查所有本地图片 / 页面 / PDF 引用是否存在，缺失时会列出并以非零状态退出。

新增项目详情页：在 `projects` 里加 `page: 'project/xxx.html'`、`hero`、`layout`
（`grid` / `stage` / `trigram`）和 `gallery`，重新生成即可。

## 更新知乎专栏（「数学神秘主义」）

知乎反爬很严格（数据中心 IP 直接 403，需要 cookie + 签名头），所以**不要**指望
GitHub Actions / Cloudflare 在构建时去抓它。正确做法是本地同步一次，然后 push：

```bash
npm run sync      # 抓知乎专栏 → 写 content/zhihu.json
npm run build     # 重新生成 HTML
# 或者一步到位：npm run publish

git add -A && git commit -m "sync zhihu" && git push
```

push 之后 GitHub Pages / Cloudflare Pages 各自重新发布，首页那 6 篇就是最新的。

**第一次用需要 cookie**（只需一次，cookie 有效期通常几个月）：

1. 浏览器登录 zhihu.com；
2. DevTools → Network → 任选一条 `/api/v4/...` 请求 → Request Headers →
   复制 `Cookie:` 后面的整串内容；
3. 存成仓库根目录的 `.zhihu-cookie`（已在 `.gitignore` 里，不会提交），
   或 `export ZHIHU_COOKIE='...'`。

不想折腾 cookie 时的替代办法：浏览器打开
`https://www.zhihu.com/column/c_2080690586630230647`，⌘S 存成 HTML，然后
`node tools/sync-zhihu.mjs --from-html ~/Downloads/xxx.html`。

其他参数：`--limit 10`（多留几篇）、`--check`（有新文章时退出码 1，可配合
shell 别名做“知乎更新了没”的检查）。

- 同步结果写在 `content/zhihu.json`（自动生成，**要提交**）。
- 抓取失败时脚本会报错退出，`build` 会自动回退到 `content/site.mjs` 里的
  `essays` 旧列表 —— 所以站点不会因为一次失败的同步而变空。
- 首页「已更新 N 篇」的数字同样来自同步结果（`period` 里的 `{n}` 占位符），
  同步失败时用 `site.mjs` 里的 `essayCount` 后备值。

### 知乎知识库（知乎直答）

知识库（`research.channels` 第一项）没有做同步：它本身就在知乎实时更新，
站上只放入口和一段说明。想换文案改 `research` → `channels` 即可。

### 想让它完全自动？

可以，但都很脆：知乎的反爬会拒绝机房 IP，cookie 也会过期。可选路线是写一个
Cloudflare Worker（自己域名下的 `/api/zhihu`）带着 cookie 去抓、KV 缓存 1 小时，
再让 GitHub Actions 定时请求它来提交 `content/zhihu.json`。相比之下，
`npm run publish` 只要 10 秒，反而更省心。

## SEO

生成器已经做的事：

- 每页独立的 `title` / `description` / `canonical` / `hreflang`（中英互指）、`og:*` 与
  Twitter card；每页的 `og:image` 用该页自己的图。
- JSON-LD 结构化数据：`Person`（含 `sameAs`：知乎、Instagram、ORCID）+ `WebSite`，
  首页与介绍页是 `ProfilePage`，项目页是 `VisualArtwork`，写作与研究页是
  `CollectionPage` + 论文的 `ScholarlyArticle`，8 个 sketch 页和视频页也各有标记。
- 社交链接带 `rel="me"`；`sitemap.xml`（含 `lastmod` / `priority`）、`robots.txt`、
  404 与旧地址跳转页 `noindex`。
- 内容全部是静态 HTML（不依赖 JS 渲染），图片都有 `alt` 和宽高。

还需要你手动做的（代码做不到）：

1. **绑定自己的域名**（`github.io` 是子域，权重低；Cloudflare 上绑自定义域名）。
2. **Google Search Console / Bing Webmaster Tools**：验证域名、提交
   `https://<域名>/sitemap.xml`。旧的 Google 验证文件只对 `cooper-atelier.github.io` 有效。
3. **外部链接**：在知乎个人主页、ORCID、Instagram、arXiv 作者页、期刊论文的
   作者信息里把个人网址改成新域名。结构化数据里的 `sameAs` 已经指向这些账号，
   但反向链接要你自己加。
4. **图片文件名**：`images/project/daily/1_s.jpeg` 这类文件名对 SEO 没帮助。
   如果愿意，可以把主要作品图改成 `daonomy-…` 之类有意义的英文名（改完跑一次
   `node tools/build.mjs`，生成器会检查引用）。

## 本地预览

```bash
python3 -m http.server 8000     # 然后打开 http://localhost:8000
```

## 设计说明

- 延续原站的深色底、紫色强调色（`#7341B4`）、Poppins + 手写体的搭配；
  中英双语、项目详情页、8 个 p5 sketch 都保留。
- hero 叠加一层 WebGL 生成图形：lemniscatic 椭圆函数 ℘ 的等值线，
  即「双周期」网格——对应专栏里椭圆曲线、虚数与双周期的主题。
  用 Jacobi theta 函数精确计算，按格点取模；指针相当于一个透镜。
  不支持 WebGL 或开启「减少动态效果」时自动关闭。
  「写作与研究」页没有用画作做背景，只用这层网格。
- 「数学神秘主义」卡片封面是椭圆曲线 y² = x³ − x（生成器直接输出 SVG）。
- **学术内容的整合方式**：原学术主页的内容全部搬进「写作与研究」页
  （`research.html`），和「项目」页平行——一个放图像作品，一个放文字成果，
  共用同一套导航、字体、颜色和页脚，但版式不同：论文／教学材料用「年份 + 标题 +
  摘要 + 链接」的索引行，而不是图片卡片。首页底部有三张卡片分别指向
  写作（知识库）、研究（最新论文）、教学（Project XXII）。
  任职经历并入「介绍 & 链接」页，简历用艺术简历（`files/Cooper_ArtCV.pdf`），
  论文 PDF 也都放在 `files/` 里，不再依赖旧的学术站。
- 字体、p5.js 全部自托管，不请求 Google Fonts / jsDelivr —— 在国内访问更稳。

## 字体与第三方代码

- Poppins、Nothing You Could Do：SIL Open Font License 1.1。
- p5.js 1.6.0：LGPL-2.1。
- `js/cosmos/*.js`：原有的 8 个生成艺术 sketch，未改动。
