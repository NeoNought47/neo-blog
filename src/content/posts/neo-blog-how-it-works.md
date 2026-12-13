---
title: "Neo's Blog (Buffet Infinity) 网站实现方法"
titleEn: "How Neo's Blog (Buffet Infinity) Is Built"
date: 2026-08-26
posted: 2026-12-11
tags: ["Learning Notes"]
---

静态站，所有页面在构建时一次性生成好 HTML，服务器只负责把现成的文件发给浏览器，目前没有后端和数据库。

## 1. 实现原理

### 1.1 框架：Astro

我写Markdown文章和.astro组件。Astro会把md转换成HTML，CSS 和少量 JS。

### 1.2 文章：内容集合

- 文章都在 `src/content/posts/`，一篇一个 `.md` 文件。
- `src/content.config.ts` 定义了文章的格式规范（schema），规定 frontmatter 必须有 `title`、`date`，可选 `titleEn`、`posted`、`tags`、`cover`、`draft` 等。
- 构建时 Astro 会逐篇检查。比如日期写错、封面图路径不存在，构建会直接报错，不会悄悄上线一个坏页面。

### 1.3 页面：文件即路由

`src/pages/` 里每个文件对应一个网址：

![](../../assets/posts/neo-blog-how-it-works/Screenshot-2026-12-11-at-7.52.55-pm.png)

npm run build 的时候Astro就会生成所有内容在dist上，然后Cloudflare 托管的是已经构建好的 `dist`。

```
用户点击首页 - 浏览器请求 / - Cloudflare 返回 dist/index.html - 浏览器显示页面
```

### 1.4 Markdown怎么变成网页

1. **Astro解析Markdown**：标题 列表 表格 代码块 转换成HTML标签
2. **项目的自定义脚本**：`src/plugins/remark-mark.mjs` 用于兼容Obsidian的语法（比如==高亮==）
3. **代码高亮**：Shiki 在构建时给代码上色，同时生成亮色（one-light）和暗色（one-dark-pro）两套颜色，用 CSS 切换。浏览器不需要跑任何高亮脚本。
4. **套进母版**：`src/layouts/Base.astro` 提供导航栏、页脚、主题切换、灯箱、阅读进度条等公共部分。

### 1.5 图片处理

图片放在 `src/assets/`，构建时由 sharp 统一压成 WebP。

- 正文图片会自动生成 880、1320、1760 三档宽度，浏览器按屏幕清晰度挑一档下载。比如手机下 1320，普通屏幕下 880。
- 质量默认调到 95（`src/plugins/image-service.mjs`）。
- 点开大图时由灯箱单独加载原尺寸。

### 1.6 交互功能（全部使用JS写在base.astro中）

- **明暗主题、中英文切换**：页面里中英文两份文字都在，用 `data-lang` 标记，切换时只是用 CSS 隐藏其中一份。你的选择存在浏览器本地，下次打开还记得。
- **搜索（⌘K）**：构建时生成一个 `search-index.json`，里面是所有文章的标题、标签、摘要。搜索时浏览器下载这个文件，在本地筛选，不需要服务器参与。
- **灯箱、阅读进度条、目录高亮**等。

### 1.7 外观设计

`src/styles/global.css` 顶部的 CSS 变量。被base.astro加载

## 2. 本地开发

`npm run dev` 启动Astro服务器

- 它**不会**提前生成所有页面，而是你访问哪个页面，就当场编译哪个
- 监听变化 热更新md或者css

## 3. 部署原理

### 3.1 构建

`npm run build` 这一步把整个网站打印成静态文件，放到 `dist/` 目录：

![](../../assets/posts/neo-blog-how-it-works/Screenshot-2026-12-11-at-6.54.35-pm.png)

![](../../assets/posts/neo-blog-how-it-works/Screenshot-2026-12-11-at-6.54.57-pm.png)

`dist/` 里的东西放到任何静态服务器上都能跑。

### 3.2 托管：Cloudflare Workers（静态资源）

```
git push
   ↓
GitHub 仓库 NeoNought47/neo-blog 更新
   ↓
Cloudflare 收到通知，拉取最新代码
   ↓
在 Cloudflare 的构建机上：npm install → npm run build
   ↓
按 wrangler.jsonc 的配置，把 dist/ 上传
   ↓
分发到 Cloudflare 全球的边缘节点
   ↓
访问 buffetinfinity.neonoughtsblog.com 的人，从最近的节点拿到页面
```

### 3.3 整体网站链路

```
Obsidian 笔记
   ↓ npm run import-obsidian（转换格式、复制图片）
src/content/posts/*.md
   ↓ npm run dev（本地预览，按需编译）
   ↓ git push
GitHub
   ↓ Cloudflare 自动构建（astro build → dist/）
Cloudflare 边缘节点
   ↓
读者的浏览器
```
