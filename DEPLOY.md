# 部署：GitHub Pages + Cloudflare Pages

网站是纯静态文件，两边都可以直接托管同一份仓库。

## 1. GitHub Pages（主站 `cooper-atelier.github.io`）

1. 把这个目录的内容推到 `cooper-atelier.github.io` 仓库的 `main` 分支
   （旧站可以先另存一个分支 / 仓库备份）。
2. 仓库 **Settings → Pages**：
   - Source：**Deploy from a branch**
   - Branch：`main` / `/ (root)`
3. 根目录已有 `.nojekyll`，GitHub 不会用 Jekyll 处理文件。
4. 旧地址已保留跳转（GitHub Pages 不支持重定向规则，所以放了跳转页）：
   - `cv.html` → `about.html`
   - `artworks.html` → `projects.html`
   - `cn/cv.html`、`cn/artworks.html` 同理

> 每次改完内容：先 `node tools/build.mjs`，再 commit 生成后的 HTML。
>
> 如果刚在知乎发了新文章：`npm run publish`（= 同步专栏 + 重新生成），
> 再把 `content/zhihu.json` 和重新生成的 HTML 一起 commit、push 即可。
> 详情见 `README.md` 的「更新知乎专栏」。

## 2. Cloudflare Pages

**方式 A：直接托管已生成的文件（推荐，和 GitHub 完全一致）**

- Build command：留空
- Build output directory：`/`
- Root directory：`/`（如果仓库里把站点放在子目录，填子目录名）

**方式 B：让 Cloudflare 跑生成器**

- Build command：`node tools/build.mjs`
- Build output directory：`/`

仓库里的 `_headers`（缓存与安全响应头）和 `_redirects`（301 跳转）只在
Cloudflare 生效；GitHub Pages 会忽略它们，不影响功能。

## 3. 域名

- GitHub Pages：仓库根目录放 `CNAME` 文件，内容为域名（例如 `cooper-atelier.com`）。
- Cloudflare Pages：Pages → Custom domains 添加同一个域名。
  如果想两个平台都能访问，DNS 上可以给 `www` 用 Cloudflare、给根域用 GitHub；
  或只保留其中一个作为主站。

## 4. 旧学术主页（zhengyuan-gao.github.io）

学术内容已经并入本站的「写作与研究」页，论文与教学材料 PDF 都在 `files/` 里，
不再依赖旧仓库。可以直接下线旧站；如果想保留旧链接，在旧仓库放一个跳转页到
`https://cooper-atelier.github.io/research.html` 即可。

## 5. 注意事项

- **不要引入外链资源**（Google Fonts、jsDelivr、统计脚本等）。国内访问
  `github.io` / `pages.dev` 本来就不稳定，外链会让首屏更慢。所有资源都在仓库内。
- Cloudflare Pages 单文件上限 25 MB（免费版），当前最大的文件是
  `images/project/wechat/ResidencyVideo.mp4`（约 13 MB），在限制之内。
  仓库总体积约 36 MB（其中 `files/` 里的 PDF 约 10 MB）。
  以后如果要传更大的视频，建议先压到 25 MB 以下。
- `images/` 里的图片不要直接替换成更大的版本；新增图片尽量控制在 300 KB 以内，
  并使用 `sips` 或 `cwebp` 之类的工具先压缩。
- 改了内容后 `node tools/build.mjs` 会重新生成 `sitemap.xml`：`lastmod` 取该文件**最后一次 git 提交的日期**
  （文件有未提交改动时取当天，不在 git 仓库里时退回文件 mtime）；不含 `changefreq` / `priority`
  （Google 直接忽略）；`cn/index.html` 输出为规范地址 `cn/`；中英成对页面带 `xhtml:link` hreflang 注解。
- 构建结束会校验所有本地引用（图片 / PDF / 链接），有缺失会列出来并以非零退出码结束。
  目前 `content/site.mjs` 里不再引用已删除的 Daonomy I/II PDF（历史里可恢复）。
