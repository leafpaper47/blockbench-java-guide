import { site, pages } from "../site.config.mjs";

const ICON_ATTRS = 'viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
export const icons = {
  search: '<svg ' + ICON_ATTRS + '><circle cx="11" cy="11" r="6.7"/><path d="m16.1 16.1 4.3 4.3"/></svg>',
  sun: '<svg class="icon-sun" ' + ICON_ATTRS + '><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
  moon: '<svg class="icon-moon" ' + ICON_ATTRS + '><path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.2a8.7 8.7 0 1 0 11 11Z"/></svg>',
  menu: '<svg class="icon-menu" ' + ICON_ATTRS + '><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  close: '<svg class="icon-close" ' + ICON_ATTRS + '><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow: '<svg class="btn__arrow" ' + ICON_ATTRS + '><path d="M4.5 12h14M12.5 6l6 6-6 6"/></svg>',
  external: '<svg ' + ICON_ATTRS + '><path d="M7 17 17 7M8 7h9v9"/></svg>',
};

export function pixelMark(className = "") {
  return '<svg class="pixel-mark ' + className + '" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<polygon points="16,2 30,10 16,18 2,10" fill="#8ed078"/>' +
    '<polygon points="2,10 16,18 16,32 2,24" fill="#4d9f76"/>' +
    '<polygon points="16,18 30,10 30,24 16,32" fill="#28614f"/>' +
    '<rect x="14" y="5" width="4" height="5" fill="#ffd27a"/><rect x="15" y="4" width="2" height="2" fill="#fff0c4"/>' +
    '<rect x="5" y="15" width="3" height="3" fill="#76bd92"/><rect x="22" y="19" width="3" height="2" fill="#3b7f68"/></svg>';
}

const NAV = [
  { label: "首页", href: "index.html", match: "home" },
  { label: "上手", href: "start.html", match: "入门" },
  { label: "进阶", href: "display.html", match: "进阶" },
  { label: "玩法", href: "plugins.html", match: "拓展" },
];

export function headerHtml(context = {}) {
  const links = NAV.map(item => {
    const current = item.match === context.current;
    return '<a href="' + item.href + '"' + (current ? ' aria-current="' + (item.match === "home" ? "page" : "true") + '"' : "") + ">" + item.label + "</a>";
  }).join("");
  return [
    '<a class="skip-link" href="#main-content">跳到正文</a>',
    '<div class="reading-progress" aria-hidden="true"></div>',
    '<header class="site-header" data-site-header>',
    '  <div class="header__inner">',
    '    <a class="brand" href="index.html" aria-label="方块手帖 · 返回首页">' + pixelMark("brand__mark") + '<span class="brand__text"><span class="brand__name">方块手帖</span><span class="brand__en">BLOCK NOTES</span></span></a>',
    '    <nav class="header__nav" aria-label="主导航">' + links + "</nav>",
    '    <div class="header__actions">',
    '      <button class="search-trigger" type="button" aria-label="搜索文档" aria-haspopup="dialog" data-search-open>' + icons.search + '<span class="search-trigger__label">搜索</span><kbd class="search-trigger__key">Ctrl K</kbd></button>',
    '      <button class="icon-btn theme-toggle" type="button" aria-label="切换明暗主题" title="切换明暗主题" data-theme-toggle>' + icons.sun + icons.moon + "</button>",
    context.current !== "home" ? '      <button class="icon-btn menu-toggle" type="button" aria-label="打开章节目录" aria-expanded="false" aria-controls="sidebar" data-nav-toggle>' + icons.menu + icons.close + "</button>" : "",
    '    </div>',
    '  </div>',
    '</header>',
  ].join("\n");
}

export function footerHtml() {
  const reading = ["start", "block", "item", "texture", "display"].map(slug => {
    const p = pages.find(x => x.slug === slug);
    return '<li><a href="' + p.slug + '.html">' + p.chapter + " · " + p.short + "</a></li>";
  }).join("");
  const official = [
    ["Blockbench 官网", "https://blockbench.net/"],
    ["下载最新版本", "https://blockbench.net/downloads"],
    ["使用手册与 Wiki", "https://blockbench.net/wiki/"],
    ["官方 plugins.json", "https://github.com/JannisX11/blockbench-plugins/blob/master/plugins.json"],
    ["本站 GitHub 仓库", site.repo],
  ].map(([label, url]) => '<li><a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '<span class="ext">↗</span></a></li>').join("");
  return [
    '<footer class="site-footer">',
    '  <div class="footer__inner">',
    '    <div class="footer__top">',
    '      <div class="footer-brand-col">',
    '        <a class="footer-brand" href="index.html">' + pixelMark() + '<div><span class="footer-brand__name">方块手帖</span><span class="footer-brand__en">BLOCK NOTES</span></div></a>',
    '        <p class="footer__blurb">把建模的笨功夫，整理成能顺手翻的笔记。关于 Java 方块、物品、贴图，还有那些让编辑器更好玩的小工具。<br>愿你的下一件作品，既有像素的分寸，也有自己的脾气。</p>',
    '        <p class="footer__stamp"><i></i> 笔记校对 · ' + site.updated + ' · ' + site.version + "</p>",
    '      </div>',
    '      <div class="footer-col"><p class="footer-col__title">从这里开始</p><ul>' + reading + "</ul></div>",
    '      <div class="footer-col"><p class="footer-col__title">官方与延伸</p><ul>' + official + "</ul></div>",
    '    </div>',
    '    <div class="footer__bottom">',
    '      <p>© ' + site.updated.slice(0, 4) + " " + site.author + ' · 以 Markdown 写成，在 GitHub Pages 发布。</p>',
    '      <p><a href="' + site.repo + '" target="_blank" rel="noopener noreferrer">GitHub 仓库 ↗</a> &nbsp;·&nbsp; <a href="' + site.repo + '/issues" target="_blank" rel="noopener noreferrer">报告内容问题 ↗</a></p>',
    '      <p class="footer__disclaimer">方块手帖是爱好者编写的非官方文档，与 Mojang Studios、Microsoft 或 Blockbench 官方没有隶属关系。Minecraft 是 Mojang Studios 的商标，Blockbench 及文中提及的插件归各自作者所有。界面与资源包格式会随版本变化，请以你使用的游戏与工具版本为准。</p>',
    '    </div>',
    '  </div>',
    '</footer>',
  ].join("\n");
}

export function searchDialogHtml(totalSections) {
  const chips = ["UV", "Display", "Palette Swap", "紫黑格", "资源包", "动画"].map(word => '<button type="button" class="search-chip" data-search-chip="' + word + '">' + word + "</button>").join("");
  return [
    '<dialog class="search-dialog" id="search-dialog" aria-labelledby="search-heading">',
    '  <div class="search-panel">',
    '    <h2 class="sr-only" id="search-heading">搜索方块手帖</h2>',
    '    <div class="search-field">' + icons.search + '<input class="search-input" id="search-input" type="search" placeholder="搜索方块、UV、Display、插件名…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-controls="search-results" aria-describedby="search-count" aria-label="搜索关键词"><kbd>Esc</kbd></div>',
    '    <div class="search-meta"><span id="search-count" aria-live="polite">输入关键词开始搜索</span><span class="search-meta__kind">全站 ' + totalSections + ' 节可搜</span></div>',
    '    <div class="search-results" id="search-results" role="listbox" aria-label="搜索结果"><div class="search-empty"><strong>想翻哪一页？</strong><p>标题、正文和代码词都能搜。也可以先点一个常用词：</p><div class="search-chips">' + chips + "</div></div></div>",
    '    <div class="search-footer"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>↵</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span><span class="search-footer__hint">Markdown 全文索引 · 无需联网</span></div>',
    '  </div>',
    '</dialog>',
  ].join("\n");
}

const THEME_BOOT = '<script>(function(){try{var saved=localStorage.getItem("blocknotes-theme");var dark=saved?saved==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=dark?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();<\/script>';

export function documentHtml({ title, description, canonical, body, bodyClass = "" }) {
  const fullTitle = title === site.name ? site.name + " · " + site.tagline : title + " · " + site.name;
  return [
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <meta name="color-scheme" content="light dark">',
    '  <meta name="theme-color" content="#f4eedf">',
    '  <meta name="description" content="' + escapeAttr(description) + '">',
    '  <meta name="author" content="' + escapeAttr(site.author) + '">',
    '  <title>' + escapeText(fullTitle) + "</title>",
    '  <link rel="canonical" href="' + site.url + canonical + '">',
    '  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">',
    '  <link rel="stylesheet" href="assets/styles.css">',
    '  <meta property="og:type" content="website">',
    '  <meta property="og:site_name" content="' + site.name + '">',
    '  <meta property="og:title" content="' + escapeAttr(fullTitle) + '">',
    '  <meta property="og:description" content="' + escapeAttr(description) + '">',
    '  <meta property="og:url" content="' + site.url + canonical + '">',
    '  <meta name="twitter:card" content="summary">',
    '  <!-- Theme boot runs before first paint so the saved choice never flashes. -->',
    '  ' + THEME_BOOT,
    '</head>',
    '<body id="top"' + (bodyClass ? ' class="' + bodyClass + '"' : "") + ">",
    body,
    '<script src="search-index.js"></script>',
    '<script src="assets/app.js" defer></script>',
    '</body>',
    '</html>',
    '',
  ].join("\n");
}

function escapeText(value) { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function escapeAttr(value) { return escapeText(value).replace(/"/g, "&quot;"); }
