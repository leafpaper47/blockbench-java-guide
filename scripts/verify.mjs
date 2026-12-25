import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pages, site } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const SHOTS = path.join(ROOT, ".artifacts");
fs.mkdirSync(SHOTS, { recursive: true });
const CHROMIUM = process.env.CHROMIUM_PATH || "C:/Users/VOS-User/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".png": "image/png" };

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname); } catch (error) { res.writeHead(400); res.end("Bad request"); return; }
  if (pathname === "/") pathname = "/index.html";
  const file = path.normalize(path.join(DOCS, pathname));
  if (!file.startsWith(DOCS) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); return; }
  res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(file));
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
let passed = 0;
function check(condition, label) {
  if (!condition) throw new Error("检查未通过：" + label);
  passed += 1; console.log("  ok " + String(passed).padStart(2, "0") + " · " + label);
}
function watch(page, bag) {
  page.on("pageerror", error => bag.push("pageerror: " + error.message));
  page.on("console", message => { if (message.type() === "error") bag.push("console: " + message.text()); });
  page.on("requestfailed", request => bag.push("requestfailed: " + request.url()));
  page.on("response", response => { if (response.status() >= 400) bag.push("HTTP " + response.status() + ": " + response.url()); });
}
const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, name) });
const fullShot = (page, name) => page.screenshot({ path: path.join(SHOTS, name), fullPage: true });
const pause = (page, ms) => page.waitForTimeout(ms);
const progressValue = value => Number((String(value).match(/scaleX\(([^)]+)\)/) || [0, 0])[1]);
let context;
let mobile;
try {
  // ================= Desktop =================
  context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, colorScheme: "light", reducedMotion: "reduce", locale: "zh-CN", permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  const runtime = [];
  watch(page, runtime);
  await page.goto(base + "/", { waitUntil: "load" });
  await pause(page, 300);

  console.log("\n[Desktop · landing]");
  const home = await page.evaluate(() => {
    const q = selector => document.querySelector(selector);
    const qa = selector => Array.from(document.querySelectorAll(selector));
    const footerMark = q(".footer-brand .pixel-mark");
    const title = q(".hero__title");
    const art = q(".hero__stage-wrap");
    return {
      title: document.title, h1: title ? title.innerText.replace(/\s+/g, " ").trim() : "",
      cards: qa(".path-card").length, chapters: qa(".path-chapter").length,
      heroSvg: !!q("#hero-stage svg.hero-svg"), faces: qa("#hero-stage .art-face").length, glowFaces: qa("#hero-stage .art-face").filter(el => /#(?:fff0b5|ffe9a3|ffecab|ffdd8b|ffd67d|ffe19a|ffd27a|f6aa52|f1a14b|f7b25a|ee9b49)/i.test(el.getAttribute("style") || "")).length,
      indexPages: window.BLOCK_NOTES_INDEX ? window.BLOCK_NOTES_INDEX.pages.length : 0, indexSections: window.BLOCK_NOTES_INDEX ? window.BLOCK_NOTES_INDEX.sections.length : 0,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      footerMark: footerMark ? footerMark.getBoundingClientRect().width + "x" + footerMark.getBoundingClientRect().height : "missing",
      titleBox: title ? { left: title.getBoundingClientRect().left, right: title.getBoundingClientRect().right } : null,
      artBox: art ? { left: art.getBoundingClientRect().left, right: art.getBoundingClientRect().right } : null,
      mobileToggle: qa("[data-nav-toggle]").length,
      modeLabels: qa(".mode-btn").map(b => b.textContent.trim()),
      h1Size: title ? getComputedStyle(title).fontSize : "",
    };
  });
  console.log("    " + JSON.stringify(home));
  check(home.title === "方块手帖 · " + site.tagline, "首页 title 包含站名与副标");
  check(home.h1.includes("从一块草方块") && home.h1.includes("小作品"), "首页主标题完整可读");
  check(home.cards === 3 && home.chapters === 9, "三条阅读路线共列出九篇手帖");
  check(home.heroSvg && home.faces > 100 && home.glowFaces > 0, "原创等距体素 SVG 与灯芯面已渲染 (" + home.faces + " 面)");
  check(home.indexPages === 9 && home.indexSections > 90, "离线全文索引已加载 (" + home.indexPages + " 篇 / " + home.indexSections + " 节)");
  check(home.overflow <= 1, "1440px 首页无横向溢出");
  check(home.footerMark === "38x38", "页脚像素标记有明确尺寸 38×38");
  check(home.titleBox && home.titleBox.right < home.artBox.left, "Hero 文案与原创插画分栏不重叠");
  check(home.mobileToggle === 0, "首页不显示无对应侧栏的目录按钮");
  check(home.modeLabels.join(",") === "纹理,实体,线框", "首页三种显示方式按钮使用官方中文标签");

  const modes = [{ mode: "solid", caption: "实体 · 纯色体块" }, { mode: "wireframe", caption: "线框 · 结构轮廓" }, { mode: "textured", caption: "纹理 · 贴图与材质" }];
  for (const step of modes) {
    await page.locator('.mode-btn[data-mode="' + step.mode + '"]').click();
    const stateAfter = await page.evaluate(() => ({ mode: document.getElementById("hero-stage").dataset.mode, caption: document.querySelector("[data-mode-caption]").textContent.trim(), pressed: Array.from(document.querySelectorAll(".mode-btn")).filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.dataset.mode), topFill: getComputedStyle(document.querySelector("#hero-stage .art-face.v-top")).fill }));
    check(stateAfter.mode === step.mode && stateAfter.caption === step.caption && stateAfter.pressed.join() === step.mode, "模型显示方式切换：" + step.caption);
    if (step.mode === "solid") check(stateAfter.topFill === "rgb(145, 205, 177)", "实体模式实际改为纯色填充");
    if (step.mode === "wireframe") check(stateAfter.topFill.includes("146, 222, 197"), "线框模式实际切换为线框填充");
  }
  await shot(page, "desktop-home.png");
  await fullShot(page, "desktop-home-full.png");

  console.log("\n[Desktop · theme]");
  await page.locator("[data-theme-toggle]").click();
  await pause(page, 180);
  check(await page.evaluate(() => document.documentElement.dataset.theme === "dark" && localStorage.getItem("blocknotes-theme") === "dark" && document.querySelector("meta[name=theme-color]").content === "#0e1c18"), "主题切到深色并保存偏好");
  check((await page.locator("[data-theme-toggle]").getAttribute("aria-label")) === "切换到浅色主题", "主题按钮的无障碍标签同步更新");
  await shot(page, "desktop-home-dark.png");
  await page.reload({ waitUntil: "load" }); await pause(page, 220);
  check(await page.evaluate(() => document.documentElement.dataset.theme === "dark"), "刷新后保留深色主题");
  await page.locator("[data-theme-toggle]").click(); await pause(page, 150);
  check(await page.evaluate(() => document.documentElement.dataset.theme === "light" && localStorage.getItem("blocknotes-theme") === "light"), "可以切回浅色主题");
  await page.reload({ waitUntil: "load" }); await pause(page, 220);
  check(await page.evaluate(() => document.documentElement.dataset.theme === "light"), "刷新后保留浅色主题");

  console.log("\n[Desktop · search]");
  const searchButton = page.locator("[data-search-open]").first();
  await searchButton.click();
  await page.waitForFunction(() => document.getElementById("search-dialog").open && document.activeElement.id === "search-input");
  check(await page.evaluate(() => document.body.classList.contains("search-open") && document.getElementById("search-input").getAttribute("role") === "combobox"), "Ctrl+K 搜索入口打开模态并聚焦输入框");
  const input = page.locator("#search-input");
  await input.fill("Palette Swap");
  await page.waitForFunction(() => document.querySelectorAll("#search-results .search-result").length > 0);
  const palette = await page.evaluate(() => ({ count: document.querySelectorAll("#search-results .search-result").length, firstTitle: document.querySelector(".search-result__title").textContent.trim(), firstHref: document.querySelector(".search-result").getAttribute("href"), firstSelected: document.querySelector(".search-result").getAttribute("aria-selected"), marks: document.querySelectorAll(".search-result__title mark").length, meta: document.getElementById("search-count").textContent, selectedCount: document.querySelectorAll(".search-result[aria-selected=true]").length }));
  console.log("    Palette Swap → " + JSON.stringify(palette));
  check(palette.count > 0 && palette.firstTitle.includes("Palette Swap"), "搜索 Palette Swap 命中标题并高亮关键词");
  check(palette.firstHref.startsWith("plugins.html#") && palette.firstSelected === "true" && palette.selectedCount === 1, "搜索直接定位到插件图鉴的准确锚点，首项默认高亮");
  await shot(page, "desktop-search.png");
  await input.fill("UV (");
  check(await page.evaluate(() => !document.getElementById("search-dialog").classList.contains("error") && document.getElementById("search-results").children.length > 0), "含正则特殊字符的查询不会报错");
  await input.fill("zzz_不存在_987");
  await pause(page, 80);
  const missing = await page.evaluate(() => ({ items: document.querySelectorAll(".search-result").length, text: document.querySelector("#search-results .search-empty").innerText, meta: document.getElementById("search-count").textContent }));
  check(missing.items === 0 && missing.text.includes("zzz_不存在_987") && missing.meta === "0 个结果", "无结果时显示友好空状态与原始关键词");
  await page.locator('[data-search-chip="紫黑格"]').click();
  await pause(page, 80);
  const chip = await page.evaluate(() => ({ value: document.getElementById("search-input").value, count: document.querySelectorAll(".search-result").length, first: document.querySelector(".search-result__title")?.textContent.trim() || "", meta: document.getElementById("search-count").textContent }));
  console.log("    chip 紫黑格 → " + JSON.stringify(chip));
  check(chip.value === "紫黑格" && chip.count > 0 && chip.meta.startsWith("找到"), "空状态的常用词芯片可一键发起搜索");
  await input.fill("模型");
  check((await page.locator(".search-result").count()) >= 2, "搜索「模型」返回多条结果");
  check((await input.getAttribute("aria-activedescendant")) === "search-result-0", "首条结果通过 aria-activedescendant 标为当前项");
  await input.press("ArrowDown");
  const activeId = await input.getAttribute("aria-activedescendant");
  const nextHref = await page.locator("#" + activeId).getAttribute("href");
  const selectedCount = await page.locator('.search-result[aria-selected="true"]').count();
  check(activeId === "search-result-1" && selectedCount === 1, "方向键在结果间移动且仅高亮一项");
  const expectedUrl = new URL(nextHref, base + "/").href;
  await input.press("Enter");
  await page.waitForFunction(expected => window.location.href === expected, expectedUrl, { timeout: 6000 });
  check(!(await page.evaluate(() => document.getElementById("search-dialog").open || document.body.classList.contains("search-open"))), "回车打开高亮结果并正常关闭搜索框");

  console.log("\n[Desktop · Markdown docs]");
  await page.goto(base + "/item.html", { waitUntil: "load" }); await pause(page, 280);
  const doc = await page.evaluate(() => {
    const q = selector => document.querySelector(selector);
    const qa = selector => Array.from(document.querySelectorAll(selector));
    const toc = q(".toc");
    return {
      title: document.title, h1: q(".doc-title").textContent.trim(), lead: !!q(".doc-article .lead"), basis: !!q(".doc-article .basis-note"),
      activeSide: q(".side-link.is-active") ? q(".side-link.is-active").innerText.replace(/\s+/g, " ").trim() : "",
      headerActive: q(".header__nav a[aria-current]") ? q(".header__nav a[aria-current]").textContent.trim() : "",
      tocLinks: qa(".toc__link").length, tocVisible: !!toc && toc.getBoundingClientRect().width > 0 && getComputedStyle(toc).display !== "none",
      code: qa(".code-block").length, highlighted: qa(".code-block code .hljs-attr, .code-block code .hljs-string").length, callouts: qa(".callout").length, tables: qa(".table-wrap").length, refLinks: qa(".doc-refs__links a").length,
      progress: q(".reading-progress").style.transform, overflow: document.documentElement.scrollWidth - window.innerWidth,
      sideBg: getComputedStyle(q(".sidebar")).getPropertyValue("--side-bg").trim(), sideBgImage: getComputedStyle(q(".sidebar")).backgroundImage, sideW: q(".sidebar").getBoundingClientRect().width,
    };
  });
  console.log("    " + JSON.stringify(doc));
  check(doc.title.includes("物品建模") && doc.title.includes("3D 短刃") && doc.title.endsWith("方块手帖"), "Markdown 标题正确成为页面 title");
  check(doc.h1.includes("物品") && doc.lead && doc.basis, "正文渲染：标题、导语、依据齐全");
  check(doc.activeSide.includes("物品") && doc.headerActive === "上手", "侧栏当前章节与顶部导航分组均正确高亮");
  check(doc.tocVisible && doc.tocLinks >= 3, "宽屏右侧本页目录显示 " + doc.tocLinks + " 个标题锚点");
  check(doc.code > 0 && doc.highlighted > 0 && doc.callouts > 0 && doc.refLinks > 0, "代码高亮、提示框、延伸阅读均实际渲染");
  check(doc.overflow <= 1 && progressValue(doc.progress) === 0, "文档桌面无溢出，顶部阅读进度为 0");
  check(doc.sideBgImage.includes("rgb(20, 57, 47)") && doc.sideBgImage.includes("linear-gradient") && doc.sideW === 280, "深林绿渐变章节侧栏宽 280px");
  await shot(page, "desktop-docs-light.png");
  await page.locator("[data-theme-toggle]").click(); await pause(page, 180);
  check(await page.evaluate(() => document.documentElement.dataset.theme === "dark"), "文档页可独立切换深色主题");
  await shot(page, "desktop-docs-dark.png");
  await page.locator("[data-theme-toggle]").click(); await pause(page, 160);

  const firstCode = page.locator(".code-block").first();
  const expectedCode = await firstCode.locator("code").evaluate(element => element.textContent);
  await firstCode.locator(".copy-code").click();
  await page.waitForFunction(() => document.querySelector(".copy-code").classList.contains("is-copied"), null, { timeout: 3000 });
  const copyState = await page.evaluate(async () => ({ text: await navigator.clipboard.readText(), label: document.querySelector(".copy-code span").textContent, aria: document.querySelector(".copy-code").getAttribute("aria-label") }));
  console.log("    clipboard → expectedLen=" + expectedCode.length + " actualLen=" + copyState.text.length + " equal=" + (copyState.text === expectedCode) + " label=" + copyState.label + " aria=" + copyState.aria + " head=" + JSON.stringify(copyState.text.slice(0, 80)) + " expectedHead=" + JSON.stringify(expectedCode.slice(0, 80)));
  // Windows 剪贴板会把换行规范化为 CRLF，比较时仅归一化行尾。
  check(expectedCode.length > 20 && copyState.text.replace(/\r\n/g, "\n") === expectedCode, "复制按钮把首段 JSON 原样写入剪贴板（仅统一 Windows CRLF 行尾）");
  check(copyState.label === "已复制" && copyState.aria === "已复制这段代码", "复制成功后按钮文案与无障碍标签反馈");
  await firstCode.scrollIntoViewIfNeeded(); await pause(page, 180);
  await shot(page, "desktop-docs-code.png");
  const midProgress = await page.evaluate(() => ({ transform: document.querySelector(".reading-progress").style.transform, y: window.scrollY }));
  const midValue = progressValue(midProgress.transform);
  check(midValue > 0 && midValue < 1 && midProgress.y > 100, "滚动到正文代码后阅读进度在 0 与 1 之间 (" + midProgress.transform + ")");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await pause(page, 300);
  const endState = await page.evaluate(() => ({ progress: document.querySelector(".reading-progress").style.transform, activeToc: document.querySelector(".toc__link.is-active")?.textContent.trim() || "", lastToc: Array.from(document.querySelectorAll(".toc__link")).at(-1).textContent.trim(), headerScrolled: document.querySelector(".site-header").classList.contains("is-scrolled") }));
  console.log("    bottom → " + JSON.stringify(endState));
  check(progressValue(endState.progress) >= 0.9999 && endState.headerScrolled, "滚至文末进度到 100%，页眉获得滚动阴影");
  check(endState.activeToc !== "" && endState.activeToc === endState.lastToc, "本页目录随滚动高亮最后一节");
  await shot(page, "desktop-docs-footer.png");
  await page.evaluate(() => window.scrollTo(0, 0)); await pause(page, 260);
  check(await page.evaluate(() => Math.abs(Number((document.querySelector(".reading-progress").style.transform.match(/scaleX\(([^)]+)\)/) || [9, 9])[1])) < 0.0001 && document.querySelector(".toc__link.is-active").textContent.trim() === document.querySelector(".toc__link").textContent.trim()), "回到顶部后进度归零、目录高亮回到第一节");

  await page.locator("[data-search-open]").click(); await page.waitForFunction(() => document.getElementById("search-dialog").open);
  await input.fill("显示调整");
  check((await page.locator("#search-results .search-result").count()) > 0, "在文档页搜索「显示调整」同样命中");
  await input.press("Escape"); await pause(page, 120);
  console.log("    after Escape → " + JSON.stringify(await page.evaluate(() => ({ open: document.getElementById("search-dialog").open, bodyLocked: document.body.classList.contains("search-open"), returnValue: document.getElementById("search-dialog").returnValue, active: document.activeElement.id }))));
  check(await page.evaluate(() => !document.getElementById("search-dialog").open && !document.body.classList.contains("search-open")), "Esc 关闭搜索并恢复页面滚动");

  console.log("\n[Desktop · all nine Markdown notebooks]");
  for (const pageInfo of pages) {
    await page.goto(base + "/" + pageInfo.slug + ".html", { waitUntil: "load" }); await pause(page, 90);
    const rendered = await page.evaluate((slug) => {
      const q = selector => document.querySelector(selector);
      const qa = selector => Array.from(document.querySelectorAll(selector));
      const active = q(".side-link.is-active");
      return { title: q(".doc-title") ? q(".doc-title").textContent.trim() : "", h1Count: qa("h1").length, activeHref: active ? active.getAttribute("href") : "", activeSide: active ? active.innerText.replace(/\s+/g, " ").trim() : "", headerActive: q(".header__nav a[aria-current]") ? q(".header__nav a[aria-current]").textContent.trim() : "", h2: qa(".doc-article h2").length, toc: qa(".toc__link").length, anchorsWithIds: qa(".doc-article h2[id], .doc-article h3[id]").length, links: qa(".doc-article a[href]").length, refs: qa(".doc-refs__links a").length, prevNext: qa(".pager-card").length, lead: !!q(".lead"), basis: !!q(".basis-note"), overflow: document.documentElement.scrollWidth - window.innerWidth, textLen: q(".doc-article").innerText.length };
    }, pageInfo.slug);
    const headerExpectation = ["start", "block", "item", "texture"].includes(pageInfo.slug) ? "上手" : ["display", "package", "tips"].includes(pageInfo.slug) ? "进阶" : "玩法";
    check(rendered.h1Count === 1 && rendered.title.length > 2 && rendered.textLen > 900 && rendered.lead && rendered.basis, pageInfo.chapter + " · " + pageInfo.nav + ": 标题/导语/依据/正文均齐");
    check(rendered.activeHref === pageInfo.slug + ".html" && rendered.headerActive === headerExpectation, pageInfo.chapter + " · 侧栏与顶部当前章节一致（" + headerExpectation + "）");
    check(rendered.h2 >= 5 && rendered.anchorsWithIds === rendered.toc && rendered.refs >= 1 && rendered.prevNext >= 1, pageInfo.chapter + " · 标题锚点(" + rendered.toc + ")、参考资料与翻页完整");
    check(rendered.overflow <= 1 && rendered.links > 3, pageInfo.chapter + " · 正文链接与桌面布局无溢出");
  }

  console.log("\n[Desktop · expanded field tips]");
  await page.goto(base + "/tips.html", { waitUntil: "load" }); await pause(page, 300);
  const tips = await page.evaluate(() => {
    const q = selector => document.querySelector(selector);
    const qa = selector => Array.from(document.querySelectorAll(selector));
    const text = q(".doc-article").innerText.replace(/\s+/g, " ");
    const required = ["动作控制", "仅显示所选项", "分组元素", "顶点捕捉", "按住 Alt", "屏幕空间画笔", "按住 Shift", "镜像绘画", "锁定 Alpha 通道", "明晰模式", "拾色器工具切换", "Windows Ink", "math.random(-30, 30)"];
    return { title: document.title, h1: q(".doc-title").textContent.trim(), h2: qa(".doc-article h2").length, h3: qa(".doc-article h3").length, toc: qa(".toc__link").length, tocVisible: q(".toc").getBoundingClientRect().width > 0,
      missing: required.filter(term => !text.includes(term)), stale: ["Action Control", "Box UV", "Per-face UV", "PLAIN TEXT"].filter(term => text.includes(term)),
      calloutGhost: qa(".callout__en").length, calloutTitles: qa(".callout__title").map(el => el.innerText.replace(/\s+/g, " ").trim()), langs: qa(".code-block__lang").map(el => el.textContent.trim()),
      refs: qa(".doc-refs__links a").map(a => a.textContent.trim()), tables: qa(".table-wrap").map(el => ({ sw: el.scrollWidth, cw: el.clientWidth, rows: el.querySelectorAll("tbody tr").length })), pres: qa(".code-block pre").map(el => ({ sw: el.scrollWidth, cw: el.clientWidth })),
      overflow: document.documentElement.scrollWidth - window.innerWidth, textLen: q(".doc-article").innerText.length, searchable: window.BLOCK_NOTES_INDEX.sections.filter(section => section.p === "tips").length, tocScroll: (() => { const box = q(".toc").getBoundingClientRect(); return { client: q(".toc").clientHeight, scroll: q(".toc").scrollHeight, top: Math.round(box.top), bottom: Math.round(box.bottom), overflowY: getComputedStyle(q(".toc")).overflowY }; })() };
  });
  console.log("    " + JSON.stringify(tips));
  check(tips.title.includes("高手效率手册") && tips.title.endsWith("方块手帖") && tips.textLen > 7000 && tips.overflow <= 1, "扩写的小技巧成为独立可读长文档，无桌面溢出");
  check(tips.h2 >= 8 && tips.h3 >= 14 && tips.tocVisible && tips.toc === tips.h2 + tips.h3, "八大主题与三级目录全部渲染为锚点 (" + tips.toc + " 项)");
  check(tips.missing.length === 0, "新收录技巧实际呈现：动作控制、选择、顶点捕捉、屏幕画笔、参考蓝图等" + (tips.missing.length ? "；缺少 " + tips.missing.join("、") : ""));
  check(tips.stale.length === 0 && tips.calloutGhost === 0 && tips.calloutTitles.some(title => title.includes("小窍门")) && tips.calloutTitles.some(title => title.includes("旁注")), "提示框不再附英文 NOTE/TIP/WARNING，旧英文界面词未回潮");
  check(tips.langs.length >= 1 && tips.langs.every(label => label === "纯文本") && tips.pres.length === 1, "巡检代码块的语言标签为中文「纯文本」并配复制按钮");
  check(tips.tables.length === 1 && tips.tables[0].rows === 7 && tips.tables[0].cw > 500, "视角速查表完整渲染七项操作");
  check(tips.refs.length === 9 && tips.refs.every(label => /[\u4e00-\u9fff]/.test(label)), "页底九条资料来源用中文概述，同时保留直达原帖的链接");
  check(tips.searchable >= 24, "离线索引收录扩写后的全部小技巧分节 (" + tips.searchable + " 节)");
  check(tips.tocScroll.scroll > tips.tocScroll.client && tips.tocScroll.overflowY === "auto" && tips.tocScroll.top >= 110 && tips.tocScroll.bottom <= 1000, "超长三级目录限高在视口内并可独立滚动，不遮挡正文或页脚");
  await shot(page, "desktop-tips.png");
  await page.locator(".table-wrap").first().scrollIntoViewIfNeeded(); await pause(page, 180);
  await shot(page, "desktop-tips-table.png");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await pause(page, 320);
  const tipTocEnd = await page.evaluate(() => { const toc = document.querySelector(".toc"); const active = toc.querySelector(".toc__link.is-active"); const box = toc.getBoundingClientRect(); const linkBox = active.getBoundingClientRect(); return { activeText: active.textContent.trim(), lastText: Array.from(toc.querySelectorAll(".toc__link")).at(-1).textContent.trim(), aria: active.getAttribute("aria-current"), scrollTop: toc.scrollTop, client: toc.clientHeight, scroll: toc.scrollHeight, linkTop: Math.round(linkBox.top), linkBottom: Math.round(linkBox.bottom), boxTop: Math.round(box.top), boxBottom: Math.round(box.bottom), visible: linkBox.top >= box.top - 1 && linkBox.bottom <= box.bottom + 1 }; });
  console.log("    bottom TOC → " + JSON.stringify(tipTocEnd));
  check(tipTocEnd.activeText === tipTocEnd.lastText && tipTocEnd.aria === "location" && tipTocEnd.scrollTop > 0 && tipTocEnd.visible, "滚到长页末尾时当前目录项在可滚目录栏中自动滚入可见范围");
  await shot(page, "desktop-tips-bottom.png");
  check(runtime.length === 0, "桌面端所有页面无运行时异常/控制台错误/请求失败" + (runtime.length ? " → " + runtime.join(" ; ") : ""));
  if (runtime.length) console.log(runtime);
  await context.close();

  // ================= Mobile =================
  console.log("\n[Mobile · 390×844]");
  mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "light", reducedMotion: "reduce", locale: "zh-CN" });
  const mp = await mobile.newPage();
  const mobileRuntime = [];
  watch(mp, mobileRuntime);
  await mp.goto(base + "/", { waitUntil: "load" }); await pause(mp, 280);
  const mobileHome = await mp.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, cards: document.querySelectorAll(".path-card").length, columns: getComputedStyle(document.querySelector(".paths-grid")).gridTemplateColumns, menuButtons: document.querySelectorAll("[data-nav-toggle]").length, titleRight: Math.max(...Array.from(document.querySelectorAll(".hero__title-line")).map(el => el.getBoundingClientRect().right)), artRight: document.querySelector(".hero__stage-wrap").getBoundingClientRect().right, actions: Array.from(document.querySelectorAll(".hero__actions a")).map(a => { const r = a.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.width)]; }) }));
  console.log("    " + JSON.stringify(mobileHome));
  check(mobileHome.width === 390 && mobileHome.scrollWidth <= 391, "手机首页无横向溢出 (" + mobileHome.scrollWidth + "/390)");
  check(mobileHome.cards === 3 && mobileHome.columns.split(" ").length === 1, "阅读路线在手机端折为单列");
  check(mobileHome.titleRight <= 391 && mobileHome.artRight <= 391, "手机端 Hero 标题与插画完整落在视口内");
  check(mobileHome.menuButtons === 0, "手机首页不渲染无效目录按钮");
  await shot(mp, "mobile-home.png");
  await fullShot(mp, "mobile-home-full.png");

  await mp.goto(base + "/item.html", { waitUntil: "load" }); await pause(mp, 260);
  const mobileDoc = await mp.evaluate(() => {
    const toggle = document.querySelector("[data-nav-toggle]");
    const side = document.querySelector(".sidebar");
    return { width: innerWidth, scrollWidth: document.documentElement.scrollWidth, toggleDisplay: toggle ? getComputedStyle(toggle).display : "missing", sideVisibility: getComputedStyle(side).visibility, titleSize: getComputedStyle(document.querySelector(".doc-title")).fontSize, tocDisplay: getComputedStyle(document.querySelector(".toc")).display, pre: Array.from(document.querySelectorAll(".code-block pre")).map(el => ({ sw: el.scrollWidth, cw: el.clientWidth })).slice(0, 3), tables: Array.from(document.querySelectorAll(".table-wrap")).map(el => ({ sw: el.scrollWidth, cw: el.clientWidth })) };
  });
  console.log("    " + JSON.stringify(mobileDoc));
  check(mobileDoc.scrollWidth <= 391, "手机文档正文无页面级横向溢出 (" + mobileDoc.scrollWidth + "/390)");
  check(mobileDoc.toggleDisplay !== "none" && mobileDoc.tocDisplay === "none" && mobileDoc.sideVisibility === "hidden", "≤960px 右侧目录收起、章节目录按钮显示且侧栏初始隐藏");
  check(mobileDoc.tables.every(table => table.cw > 300) && mobileDoc.tables.some(table => table.sw > table.cw), "窄表格正常回流；超出列宽的表格在自身容器内横向滚动，不撑破页面");
  await shot(mp, "mobile-docs.png");
  await mp.locator("[data-nav-toggle]").tap(); await pause(mp, 160);
  const navOpen = await mp.evaluate(() => { const side = document.querySelector(".sidebar"); const box = side.getBoundingClientRect(); return { open: document.body.classList.contains("nav-open"), expanded: document.querySelector("[data-nav-toggle]").getAttribute("aria-expanded"), left: box.left, width: box.width, visibility: getComputedStyle(side).visibility, active: document.activeElement.className, label: document.querySelector("[data-nav-toggle]").getAttribute("aria-label") }; });
  console.log("    drawer → " + JSON.stringify(navOpen));
  check(navOpen.open && navOpen.expanded === "true" && navOpen.visibility === "visible" && navOpen.left >= -1 && navOpen.width > 250 && navOpen.width <= 390, "章节抽屉从左侧滑入、宽度不超过视口");
  check(navOpen.active.includes("sidebar__close") && navOpen.label === "关闭章节目录", "打开抽屉后焦点进入关闭按钮，按钮状态同步");
  await shot(mp, "mobile-nav.png");
  await mp.locator(".sidebar__close").tap(); await pause(mp, 160);
  const navClosed = await mp.evaluate(() => ({ open: document.body.classList.contains("nav-open"), expanded: document.querySelector("[data-nav-toggle]").getAttribute("aria-expanded"), visibility: getComputedStyle(document.querySelector(".sidebar")).visibility, focused: document.activeElement.hasAttribute("data-nav-toggle") }));
  check(!navClosed.open && navClosed.expanded === "false" && navClosed.visibility === "hidden" && navClosed.focused, "关闭抽屉后侧栏隐藏、焦点归还目录按钮");
  await mp.locator("[data-search-open]").first().tap();
  await mp.waitForFunction(() => document.getElementById("search-dialog").open);
  await mp.locator("#search-input").fill("显示调整"); await pause(mp, 100);
  const mobileSearch = await mp.evaluate(() => { const box = document.querySelector(".search-dialog").getBoundingClientRect(); return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: innerWidth, height: innerHeight, results: document.querySelectorAll(".search-result").length, inputVisible: document.querySelector(".search-input").getBoundingClientRect().width > 100 }; });
  console.log("    search → " + JSON.stringify(mobileSearch));
  check(mobileSearch.results > 0 && mobileSearch.left >= 0 && mobileSearch.right <= 390 && mobileSearch.bottom <= 844, "手机端搜索框完整显示在视口内并返回结果");
  await shot(mp, "mobile-search.png");
  await mp.locator("#search-input").press("Escape"); await pause(mp, 120);
  check(!(await mp.evaluate(() => document.getElementById("search-dialog").open)), "手机端 Esc/键盘关闭搜索框可恢复页面");

  console.log("\n[Mobile · expanded field tips]");
  await mp.goto(base + "/tips.html", { waitUntil: "load" }); await pause(mp, 280);
  const mobileTips = await mp.evaluate(() => {
    const qa = selector => Array.from(document.querySelectorAll(selector));
    return { width: innerWidth, scrollWidth: document.documentElement.scrollWidth, h1: document.querySelector(".doc-title").textContent.trim(), toggleDisplay: getComputedStyle(document.querySelector("[data-nav-toggle]")).display, tocDisplay: getComputedStyle(document.querySelector(".toc")).display,
      tables: qa(".table-wrap").map(el => ({ sw: el.scrollWidth, cw: el.clientWidth, left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right })), pres: qa(".code-block pre").map(el => ({ sw: el.scrollWidth, cw: el.clientWidth })), ghost: qa(".callout__en").length, labels: qa(".callout__title").map(el => el.innerText.replace(/\s+/g, " ").trim()), lang: document.querySelector(".code-block__lang").textContent.trim(), paragraphs: qa(".doc-article p").length };
  });
  console.log("    " + JSON.stringify(mobileTips));
  check(mobileTips.h1.includes("高手效率手册") && mobileTips.width === 390 && mobileTips.scrollWidth <= 391, "手机端小技巧长页无页面级横向溢出 (" + mobileTips.scrollWidth + "/390)");
  check(mobileTips.toggleDisplay !== "none" && mobileTips.tocDisplay === "none", "手机端保留章节抽屉入口，长目录不挤压正文");
  check(mobileTips.tables.length === 1 && mobileTips.tables[0].cw > 300 && mobileTips.tables[0].cw < 390 && mobileTips.tables[0].sw > mobileTips.tables[0].cw && mobileTips.tables[0].left >= 0 && mobileTips.tables[0].right <= 390, "三列速查表保留可读宽度，仅在自身容器横向滚动");
  check(mobileTips.pres.length === 1 && mobileTips.pres[0].cw > 200 && mobileTips.pres[0].sw > mobileTips.pres[0].cw, "巡检清单在自身代码框内横向滚动，长行不撑破手机正文");
  check(mobileTips.ghost === 0 && mobileTips.lang === "纯文本" && mobileTips.labels.length >= 2 && mobileTips.labels.every(label => /[\u4e00-\u9fff]/.test(label) && !/\b(?:NOTE|TIP|WARNING|IMPORTANT|CAUTION|PLAIN TEXT)\b/.test(label)), "手机端提示与代码语言标签无残留英文角标");
  await mp.evaluate(() => window.scrollTo(0, 0)); await pause(mp, 150);
  await shot(mp, "mobile-tips.png");
  await mp.locator(".table-wrap").first().scrollIntoViewIfNeeded(); await pause(mp, 180);
  await shot(mp, "mobile-tips-table.png");
  check(mobileRuntime.length === 0, "手机端无运行时异常/控制台错误/请求失败" + (mobileRuntime.length ? " → " + mobileRuntime.join(" ; ") : ""));
  await mobile.close();

  console.log("\nALL CHECKS PASSED: " + passed + " — screenshots in .artifacts/");
} catch (error) {
  console.error("\nVERIFICATION FAILED: " + (error && error.stack ? error.stack : String(error)));
  process.exitCode = 1;
} finally {
  if (mobile) await mobile.close().catch(() => {});
  if (context) await context.close().catch(() => {});
  await browser.close().catch(() => {});
  await new Promise(resolve => server.close(resolve));
}
