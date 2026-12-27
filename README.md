# Neneneko - ねねねこ

欢迎来到我的个人博客：Neneneko！

本站模仿 Google Material 3 Expressive 设计，内置多套主题（壁纸 4 张 + MD3 主题颜色）

使用纯 HTML CSS JS 编写。
部署在 GitHub Pages 和 CloudFlare Pages 上。

| 平台 | 链接 |
|---|---|
| `GitHub Pages` | [neneneko.l.cd](https://neneneko.l.cd) |
| `CloudFlare Pages` | [0u0.l.cd](https://0u0.l.cd) |

*有很多 vibe 成分(*

---

## 目录速览

| 路径 | 说明 |
|---|---|
| `index.html` | 首页 |
| `404.html` | 自定义 404 页 |
| `PAGE*.html` | 文章 / 影音 / 项目 / 关于 的分区页 |
| `articles/article*.html` | 文章（含上一篇/下一篇导航） |
| `videos/video*.html` | 影音 |
| `_redirects` | 旧文章/视频地址 → 新目录的 301 规则 |
| `js/` | 站点脚本与其压缩产物 |
| `styles/` | 样式（含主题变量、文章排版、播放器、giscus 主题） |
| `vendor/` | 自托管的第三方库（highlight.js、web-mascot 桌宠引擎） |
| `mascot_pack/` | 桌宠素材 |
| `mikutap/` | 第三方音游小玩具（原样收录） |
| `build.js` | 压缩构建脚本 |
| `robots.txt` / `sitemap.xml` | 搜索引擎配置 |

## 本地预览

站点是纯静态的，但**站内链接是无扩展名写法**（`/articles/article10` 而不是 `articles/article10.html`，
和 Cloudflare Pages 的清理 URL 行为保持一致，见下面"性能约定"）。
`python3 -m http.server` 只会按文件路径找文件，访问 `/articles/article10` 会直接 404，
所以请用仓库自带的小服务器：

```bash
npm run serve        # http://127.0.0.1:8000
# 或 node tools/preview.js 8080
```

它会补上 Pages 的几条行为：`/articles/article10` → 返回 `articles/article10.html`；
访问 `*.html` → 301 跳回无扩展名版本；旧的 `/article10`、`/video1`
→ 301 跳到 `/articles/...`、`/videos/...`（与根目录 `_redirects` 一致）。

部署不需要构建步骤：GitHub Pages / CloudFlare Pages 直接发布仓库根目录。



## 构建

页面加载的是 `*.min.js` 和合并后的 `styles/bundle.css`，仓库里保存的是可读源码。
**改完源码后请重新构建**，否则改动不会在线上生效：

```bash
npm install     # 首次，安装 terser
npm run build   # 生成产物 + 合并 CSS + 刷新资源指纹
```

`npm run build` 做三件事：

1. 压缩 JS：`js/script.js` → `js/script.min.js`，`xf-MusicPlayer.js` → `xf-MusicPlayer.min.js`
2. 合并首屏 CSS：`style.css` + `article-typography.css` + `viewer.css` +
   highlight 主题 → `styles/bundle.css`（顺序与原 `<link>` 完全一致，层叠顺序不变）
3. 给产物算内容指纹，回写进全部 HTML 页面（含 `404.html`）：`styles/bundle.css?v=c2e3f12809`

映射关系：

| 源码 | 产物 | 被谁加载 |
|---|---|---|
| `js/script.js` | `js/script.min.js` | 全部页面 |
| `xf-MusicPlayer.js` | `xf-MusicPlayer.min.js` | 全部页面 |
| `styles/style.css` 等 4 个 CSS | `styles/bundle.css` | 全部页面 |

> `styles/bundle.css` 是**生成物，不要手改**；改完 `styles/*.css` 后重新 `npm run build`。
> 资源指纹没变说明文件没变，浏览器就会一直用本地缓存。

## 性能约定



1. **站内链接一律无扩展名**：写成 `href="/articles/article10"`，不要写 `href="/articles/article10.html"`。
   Pages 会把带 `.html` 的地址 308 跳到无扩展名版本，等于每次点击多一个完整往返。
   侧边栏高亮、SPA 路由都基于 `pageKey()` 归一化后比较，写错扩展名会认不出来。
2. **`js/script.js` 里的 `loadPage()` 只管换 DOM**：取 HTML 由 `fetchPageHTML()` 负责，
   它有 12 秒硬超时、60 秒内存缓存、同名请求合并（预取在路上时点下去直接搭车）。
   改路由逻辑时别把 `navSeq` 的序号判断删掉，否则快速连点会互相覆盖 DOM。
3. **预取**：鼠标悬停 / 键盘聚焦 / 首屏空闲时会提前抓目标页 HTML。想关掉改
   `warmUpNavigation()` 即可；弱网与"省流量模式"下自动跳过。
4. **代码高亮按需加载**：`vendor/highlight.js` 不再写进 HTML，第一次出现
   `<code-box>` 时才由 `ensureHighlight()` 动态注入。新增语言要把语言包放进
   `vendor/highlight.js/11.9.0/` 并加进 `HIGHLIGHT_PACKS`。
5. **`_headers` 里 `/js/*`、`/styles/*` 是长缓存**，靠 `?v=` 指纹失效。
   新增静态文件如果也需要长缓存，记得加进 `build.js` 的 `VERSIONED` 列表。



## 许可证

- **程序代码**（HTML / CSS / JS / 构建脚本）：**GNU GPL v3.0** — 见 [LICENSE](LICENSE)
- **本站原创图文**（文章、小说、自制截图）：**CC BY-NC-SA 4.0**
- **桌宠素材** `mascot_pack/`（Neuro / Evil，第三方）：**CC BY-NC-SA 4.0，
  仅限非商业**；美术 Paccha，配置 @promote.
- **第三方画作**（pixiv 等平台的插画，用于头图/封面/头像）：**版权归原画师，
  不在本仓库授权范围内**

> 说明：本站内嵌的音乐播放器来自第三方作品「小枫音乐播放器」的旧版实现
> （作者 小枫），该版本以 **GPL-3.0** 发布。因此本站自有代码也一并采用 GPL-3.0，使授权保持一致。

详细说明见 [LICENSING.md](LICENSING.md)，第三方组件与画作的授权情况见
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
