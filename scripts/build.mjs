import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site, pages, navGroups } from "../site.config.mjs";
import { heroArt } from "./art.mjs";
import { renderMarkdown, extractTitle, readingStats, cleanMarkdown } from "./markdown.mjs";
import { headerHtml, footerHtml, searchDialogHtml, documentHtml, icons, pixelMark } from "./ui.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs");
const SRC = path.join(ROOT, "src");
const CONTENT = path.join(ROOT, "content");
const officialPlugins = JSON.parse(fs.readFileSync(path.join(ROOT, "research", "plugins.json"), "utf8"));
const PLUGIN_TOTAL = Object.keys(officialPlugins).length;
const CURATED_TOTAL = 39; // Each one appears in content/plugins.md with metadata from the official index.

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });

// ---------- 1. Read and render the nine Markdown notebooks ----------
const docs = pages.map((page, order) => {
  const raw = fs.readFileSync(path.join(CONTENT, page.slug + ".md"), "utf8");
  const { title, body } = extractTitle(raw);
  const { html, toc } = renderMarkdown(body);
  const stats = readingStats(body);
  return { ...page, order, raw, body, title, html, toc, ...stats };
});

// ---------- 2. Build a full-text index, sectioned at h2 / h3 ----------
function buildSections(doc) {
  const sections = [];
  const lines = doc.body.split(/\r?\n/);
  let cursor = 0;
  let inFence = false;
  let h2Title = "";
  let current = { title: "导读", anchor: "", parent: "", lines: [] };
  const flush = () => {
    const text = cleanMarkdown(current.lines.join("\n"));
    if (text || current.anchor) sections.push({ p: doc.slug, a: current.anchor, t: current.title, parent: current.parent, x: text });
  };
  const nextHeading = (depth) => {
    while (cursor < doc.toc.length && doc.toc[cursor].depth !== depth) cursor += 1;
    const hit = doc.toc[cursor];
    if (hit) cursor += 1;
    return hit || { id: "section", text: "" };
  };
  for (const line of lines) {
    if (line.trimStart().startsWith("```")) { inFence = !inFence; current.lines.push(line); continue; }
    if (!inFence && line.startsWith("## ")) {
      flush();
      const entry = nextHeading(2);
      h2Title = cleanMarkdown(line.slice(3));
      current = { title: h2Title, anchor: entry.id, parent: "", lines: [] };
      continue;
    }
    if (!inFence && line.startsWith("### ")) {
      flush();
      const entry = nextHeading(3);
      current = { title: cleanMarkdown(line.slice(4)), anchor: entry.id, parent: h2Title, lines: [] };
      continue;
    }
    current.lines.push(line);
  }
  flush();
  return sections;
}
const sections = docs.flatMap(buildSections);
const searchIndex = {
  generatedAt: site.updated,
  pages: docs.map(d => ({ slug: d.slug, title: d.title, chapter: d.chapter, group: d.group, nav: d.nav, short: d.short, summary: d.summary, accent: d.accent, minutes: d.minutes })),
  sections,
};
const indexSource = "window.BLOCK_NOTES_INDEX = " + JSON.stringify(searchIndex).replace(/</g, "\\u003c") + ";\n";
fs.writeFileSync(path.join(OUT, "search-index.js"), indexSource, "utf8");

// ---------- 3. Docs pages: forest sidebar, prose article, right-hand TOC ----------
function sidebarHtml(doc) {
  const groups = navGroups.map((group, groupIndex) => {
    const items = docs.filter(d => d.group === group);
    const links = items.map(d => {
      const active = d.slug === doc.slug;
      return '<li><a class="side-link' + (active ? " is-active" : "") + '" href="' + d.slug + '.html"' + (active ? ' aria-current="page"' : "") + '><span class="side-link__num">' + d.chapter + '</span><span>' + d.nav + "</span></a></li>";
    }).join("");
    return '<div class="side-group"><p class="side-group__label"><strong>' + group + '</strong><span class="side-group__rule"></span><span>0' + (groupIndex + 1) + " / " + String(items.length).padStart(2, "0") + ' 节</span></p><ul class="side-links">' + links + "</ul></div>";
  }).join("\n");
  const issueUrl = site.repo + "/issues";
  return [
    '<aside class="sidebar" id="sidebar" aria-label="章节目录">',
    '  <div class="sidebar__inner">',
    '    <button class="icon-btn sidebar__close" type="button" aria-label="关闭章节目录" data-nav-close>' + icons.close + "</button>",
    '    <div class="sidebar__top"><p class="side-kicker">FIELD INDEX · 章节</p><h2 class="sidebar__title">章节目录</h2></div>',
    groups,
    '    <div class="sidebar__foot"><div class="side-card"><p class="side-card__title"><i></i>阅读提示</p><p>本篇约 ' + doc.minutes + ' 分钟读完。示例会随版本演进，请以你的游戏与工具版本为准；发现笔误或更好的做法，欢迎到 <a href="' + issueUrl + '" target="_blank" rel="noopener noreferrer">GitHub</a> 告诉我。</p></div></div>',
    '  </div>',
    '</aside>',
  ].join("\n");
}

function pagerHtml(doc) {
  const prev = docs[doc.order - 1];
  const next = docs[doc.order + 1];
  const cards = [];
  if (prev) cards.push('<a class="pager-card pager-card--prev" href="' + prev.slug + '.html" rel="prev"><span class="pager-card__kicker">← 上一篇 · 第 ' + prev.chapter + ' 帖</span><span class="pager-card__meta">' + prev.group + ' · 约 ' + prev.minutes + ' 分钟</span><strong>' + prev.title + "</strong></a>");
  if (next) cards.push('<a class="pager-card pager-card--next" href="' + next.slug + '.html" rel="next"><span class="pager-card__kicker">下一篇 · 第 ' + next.chapter + ' 帖 →</span><span class="pager-card__meta">' + next.group + ' · 约 ' + next.minutes + ' 分钟</span><strong>' + next.title + "</strong></a>");
  return cards.length ? '<nav class="doc-pager" aria-label="章节翻页">' + cards.join("") + "</nav>" : "";
}

function tocHtml(doc) {
  const items = doc.toc.map(item => '<li class="toc__item toc__item--h' + item.depth + '"><a class="toc__link" href="#' + item.id + '" data-toc-link>' + item.text + "</a></li>").join("\n");
  return '<aside class="toc" aria-label="本页目录"><p class="toc__label">On this page · 本页目录</p><ul class="toc__list">' + items + '</ul><a class="toc__top" href="#top">↑ 回到页面顶部</a></aside>';
}

function docsPage(doc) {
  const refs = doc.sources.map(src => '<a href="' + src.url + '" target="_blank" rel="noopener noreferrer">' + src.label + "</a>").join("");
  const body = [
    headerHtml({ current: doc.group }),
    '<div class="docs-shell" style="--chapter-accent:' + doc.accent + '">',
    sidebarHtml(doc),
    '  <div class="sidebar-scrim" data-nav-close aria-hidden="true"></div>',
    '  <div class="docs-content">',
    '    <main class="doc-main" id="main-content">',
    '      <article class="doc-article prose">',
    '        <header class="doc-hero" data-chapter="' + doc.chapter + '"><div class="doc-hero__meta"><span class="chapter-badge">第 ' + doc.chapter + ' 帖 · NOTE</span><span class="chapter-group-label">' + doc.group + "路线 / " + doc.group.toUpperCase() + '</span></div><h1 class="doc-title">' + doc.title + "</h1></header>",
    doc.html,
    '      </article>',
    '      <aside class="doc-refs" aria-label="本页参考的官方资料"><p class="doc-refs__title">延伸阅读 · Official sources</p><div class="doc-refs__links">' + refs + "</div></aside>",
    pagerHtml(doc),
    '    </main>',
    tocHtml(doc),
    '  </div>',
    '</div>',
    footerHtml(),
    searchDialogHtml(sections.length),
  ].join("\n");
  return documentHtml({
    title: doc.title,
    description: doc.summary,
    canonical: doc.slug + ".html",
    body,
    bodyClass: "page-doc page-" + doc.slug,
  });
}
for (const doc of docs) fs.writeFileSync(path.join(OUT, doc.slug + ".html"), docsPage(doc), "utf8");

// ---------- 4. Landing page: hand-inked field guide meets the workbench ----------
const lineIcons = {
  cube: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M16 3.5 27.5 9.8v12.4L16 28.5 4.5 22.2V9.8L16 3.5Z" fill="currentColor" fill-opacity=".12"/><path d="M4.8 9.9 16 16l11-6.1M16 16v12.2"/><path d="m10.5 6.9 11.2 6.1"/></svg>',
  layers: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="m16 4 11.5 6L16 16 4.5 10 16 4Z" fill="currentColor" fill-opacity=".14"/><path d="m4.5 15.5 11.5 6 11.5-6M4.5 21l11.5 6 11.5-6"/></svg>',
  plug: '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="4" width="10.5" height="10.5" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="17.5" y="4" width="10.5" height="10.5" rx="2.5"/><rect x="4" y="17.5" width="10.5" height="10.5" rx="2.5"/><path d="M22.75 18v9.5M18 22.75h9.5" stroke-width="2.2"/></svg>',
};

const paths = [
  {
    group: "入门", cls: "", ghost: "01", icon: lineIcons.cube,
    kicker: "PATH 01 · 从零到第一件作品", title: "先捏出第一块",
    desc: "第一次打开 Blockbench？先做一盏苔藓灯，再画一把翠羽短刃。把选格式、搭立方体、上色、导出这条线完整走通。",
  },
  {
    group: "进阶", cls: "path-card--craft", ghost: "02", icon: lineIcons.layers,
    kicker: "PATH 02 · 从编辑器走进游戏", title: "让它真的装得进去",
    desc: "模型已经像样，却在游戏里姿势不对、贴图发白？学 UV、Display 和资源包目录，把「编辑器里好看」变成「进游戏也好看」。",
  },
  {
    group: "拓展", cls: "path-card--explore", ghost: "03", icon: lineIcons.plug,
    kicker: "PATH 03 · 打开玩心与工具箱", title: "好玩，也要有章法",
    desc: "从滑条公式、备份习惯，到编辑精选的 39 款插件：配色、修面、打包、动画各有好手；最后收下一张按症状查的排错清单。",
  },
];

function pathsHtml() {
  const cards = paths.map(item => {
    const groupDocs = docs.filter(d => d.group === item.group);
    const chapters = groupDocs.map(d => '<li><a class="path-chapter" href="' + d.slug + '.html"><span class="path-chapter__num">' + d.chapter + '</span><span class="path-chapter__text"><span class="path-chapter__name">' + d.nav + '</span><span class="path-chapter__sum">' + d.summary + '</span></span><span class="path-chapter__arrow" aria-hidden="true">→</span></a></li>').join("");
    return '<article class="path-card ' + item.cls + '"><span class="path-card__ghost" aria-hidden="true">' + item.ghost + '</span><div class="path-card__head"><span class="path-icon">' + item.icon + '</span><div><p class="path-card__kicker">' + item.kicker + '</p><h3 class="path-card__title">' + item.title + '</h3></div></div><p class="path-card__desc">' + item.desc + '</p><ul class="path-chapters">' + chapters + "</ul></article>";
  }).join("\n");
  return [
    '<section class="section section--paths" aria-labelledby="paths-title">',
    '  <div class="container">',
    '    <div class="section-head"><div class="section-head__main"><p class="section-kicker">Reading paths · 三条路线</p><h2 class="section-title" id="paths-title">今天想捏点什么？选一条路。</h2><p class="section-desc">九篇手帖不必从头啃到尾。按你此刻的目标挑一条：从第一块立方体开始，或者直接去修那个让你抓耳挠腮的问题。</p></div><a class="section-aside" href="start.html">不确定从哪开始？先读第 01 帖' + icons.arrow + "</a></div>",
    '    <div class="paths-grid">' + cards + "</div>",
    '  </div>',
    '</section>',
  ].join("\n");
}

function deepLink(needle) {
  const doc = docs.find(d => d.slug === "plugins");
  const hit = doc.toc.find(item => item.text.includes(needle));
  return hit ? "plugins.html#" + hit.id : "plugins.html";
}

function pluginBandHtml() {
  const peeks = [
    { needle: "Palette Swap", mono: "PS", tile: "#f0aa4e", ink: "#1e2a20", kind: "COLOR · 配色", title: "Palette Swap", text: "一键给整套色系换宝石。保留原来的明暗关系，实时预览，还能撤销。", meta: "v2.2.0 · Cmetanochkaa" },
    { needle: "Animated Java", mono: "AJ", tile: "#7ed8b1", ink: "#10271f", kind: "ANIMATION · 动画", title: "Animated Java", text: "用展示实体在 Java 版里编排复杂动画，把资源包和数据包一起交给游戏。", meta: "v1.11.0 · Titus Evans / SnaveSutit" },
    { needle: "Java Display Animator", mono: "DA", tile: "#f29a7d", ink: "#291b16", kind: "DISPLAY · 逐帧展示", title: "Java Display Animator", text: "按物品的展示场景预览逐帧烘焙的动画，并导出完整资源包与驱动数据包。", meta: "v1.1.2 · rieyi" },
    { needle: "Brush Tuna", mono: "BT", tile: "#92c5ee", ink: "#142430", kind: "PAINT · 绘画", title: "Brush Tuna", text: "重做画笔预设系统：更顺手的界面，还有几项让像素画更自由的新本事。", meta: "v1.0.6 · SnaveSutit & Embody Games" },
  ];
  const cards = peeks.map(p => '<a class="plugin-peek" href="' + deepLink(p.needle) + '" style="--tile:' + p.tile + ';--tile-ink:' + p.ink + '"><div class="plugin-peek__top"><span class="plugin-peek__mono" aria-hidden="true">' + p.mono + '</span><span class="plugin-peek__kind">' + p.kind + '</span></div><h3>' + p.title + '</h3><p>' + p.text + '</p><div class="plugin-peek__foot"><span>' + p.meta + '</span><span class="go">看详情 →</span></div></a>').join("\n");
  return [
    '<section class="plugin-band" aria-labelledby="plugins-title">',
    '  <div class="container"><div class="plugin-band__inner">',
    '    <div class="plugin-copy"><p class="section-kicker">Plugins &amp; delight · 插件与有趣功能</p><h2 class="section-title" id="plugins-title">模型做完之后，<br>好玩的部分才刚开始。</h2><p class="plugin-copy__lede">官方索引里有 <strong>' + PLUGIN_TOTAL + '</strong> 个插件。我们捞出其中 <strong>' + CURATED_TOTAL + '</strong> 款：有把 UV 白边一抹就平的「救火队」，也有把 Blockbench 变成调色盘、录影棚，甚至让模型在游戏里动起来的魔法。</p><ul class="plugin-copy__points"><li>换肤 · Palette Swap</li><li>画笔 · Brush Tuna</li><li>修面 · Plaster / Optimize</li><li>动画 · Animated Java</li><li>逐帧展示 · Display Animator</li><li>找回备份 · Backup Viewer</li></ul><a class="btn btn--amber" href="plugins.html">逛完整插件图鉴' + icons.arrow + '</a><p class="plugin-band__note">索引快照 ' + site.updated + ' · 版本与兼容信息来自官方插件清单。作者维护节奏不同，安装前请核对你的 Blockbench 版本。</p></div>',
    '    <div class="plugin-peeks">' + cards + "</div>",
    '  </div></div>',
    '</section>',
  ].join("\n");
}

const totalMinutes = docs.reduce((sum, d) => sum + d.minutes, 0);
const hero = [
  '<div class="landing">',
  '  <main id="main-content">',
  '    <section class="hero" aria-labelledby="hero-title">',
  '      <div class="container"><div class="hero__inner">',
  '        <div class="hero__copy">',
  '          <p class="hero__eyebrow"><span class="eyebrow-pixel" aria-hidden="true"><i></i><i></i><i></i></span>写在草稿纸上的 Blockbench 手帖<span class="eyebrow-en">JAVA EDITION / FIELD NOTES</span></p>',
  '          <h1 class="hero__title" id="hero-title"><span class="hero__title-line">从一块草方块，</span><span class="hero__title-line">到一件会发光的</span><span class="hero__title-line"><span class="hero__title-mark">小作品</span><span class="hero__title-dot">。</span></span></h1>',
  '          <p class="hero__lede"><strong>方块手帖</strong>是写给 Minecraft Java 版创作者的 Blockbench 实操笔记。从第一个立方体、第一张会呼吸的像素贴图开始，一路做到资源包与 Display 手持，再挖出那些让人忍不住多试一次的插件。</p>',
  '          <div class="hero__actions"><a class="btn btn--primary" href="start.html">从第 01 帖开始' + icons.arrow + '</a><a class="btn btn--ghost" href="plugins.html">翻插件图鉴' + icons.arrow + "</a></div>",
  '          <div class="hero__meta"><div class="stat"><strong>' + docs.length + '</strong><span>篇原创手帖</span></div><div class="stat"><strong>' + CURATED_TOTAL + '</strong><span>款编辑精选插件</span></div><div class="stat"><strong>' + PLUGIN_TOTAL + '</strong><span>条插件索引快照</span></div></div>',
  '        </div>',
  '        <div class="hero__visual"><div class="hero__stage-wrap">',
  '          <div class="art-board">',
  '            <div class="art-board__bar"><span class="art-board__lights" aria-hidden="true"><i></i><i></i><i></i></span><span class="art-board__name">moss_lantern.bbmodel <span>/ isometric study</span></span><span class="art-board__tag">原创 · FIELD SKETCH</span></div>',
  '            <div class="hero-stage" data-mode="textured" id="hero-stage">' + heroArt() + "</div>",
  '            <div class="art-board__controls"><div class="mode-switch" role="group" aria-label="切换模型显示方式"><button class="mode-btn is-active" type="button" data-mode="textured" aria-pressed="true">Textured</button><button class="mode-btn" type="button" data-mode="solid" aria-pressed="false">Solid</button><button class="mode-btn" type="button" data-mode="wireframe" aria-pressed="false">Wireframe</button></div><span class="art-board__caption" data-mode-caption>Textured · 贴图与材质</span></div>',
  '          </div>',
  '          <p class="hero__note"><svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1.5 9.7 6l4.5 1.7-4.5 1.7L8 13.9 6.3 9.4 1.8 7.7 6.3 6 8 1.5Z"/></svg>原创等距体素设定稿 · 不是软件截图 · 点下方试试三种看法</p>',
  '        </div></div>',
  '      </div></div>',
  '    </section>',
  pathsHtml(),
  '  </main>',
  '</div>',
].join("\n");

const landingBody = [
  headerHtml({ current: "home" }),
  hero,
  pluginBandHtml(),
  footerHtml(),
  searchDialogHtml(sections.length),
].join("\n");
const landingHtml = documentHtml({
  title: site.name,
  description: site.description,
  canonical: "/",
  body: landingBody,
  bodyClass: "page-home",
});
fs.writeFileSync(path.join(OUT, "index.html"), landingHtml, "utf8");

// ---------- 5. Static assets, sitemap and Hosting metadata ----------
fs.copyFileSync(path.join(SRC, "styles.css"), path.join(OUT, "assets", "styles.css"));
if (fs.existsSync(path.join(SRC, "app.js"))) fs.copyFileSync(path.join(SRC, "app.js"), path.join(OUT, "assets", "app.js"));

const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#153c32"/><g transform="translate(10 10) scale(1.375)" shape-rendering="crispEdges"><polygon points="16,2 30,10 16,18 2,10" fill="#8ed078"/><polygon points="2,10 16,18 16,32 2,24" fill="#4d9f76"/><polygon points="16,18 30,10 30,24 16,32" fill="#28614f"/><rect x="14" y="5" width="4" height="5" fill="#ffd27a"/><rect x="15" y="4" width="2" height="2" fill="#fff0c4"/></g></svg>\n';
fs.writeFileSync(path.join(OUT, "assets", "favicon.svg"), favicon, "utf8");
fs.writeFileSync(path.join(OUT, ".nojekyll"), "", "utf8");

const urls = [site.url + "/", ...docs.map(d => site.url + "/" + d.slug + ".html")];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => "  <url><loc>" + u + "</loc><lastmod>" + site.updated + "</lastmod></url>").join("\n") + "\n</urlset>\n";
fs.writeFileSync(path.join(OUT, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + site.url + "/sitemap.xml\n", "utf8");

console.log("Built " + docs.length + " Markdown pages + landing -> docs/");
console.log("Index: " + searchIndex.sections.length + " searchable sections · " + docs.map(d => d.slug + " " + d.minutes + "min " + d.units + "u").join(" | "));
console.log("Reading total: " + totalMinutes + " min; plugin index: " + PLUGIN_TOTAL + "; curated: " + CURATED_TOTAL);
