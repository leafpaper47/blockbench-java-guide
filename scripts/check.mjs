// 静态检查生成后的 docs/：不启动浏览器也能验证页面、锚点、资源、搜索索引是否相互闭合。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pages, site } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const failures = [];
function verify(condition, message) { if (!condition) failures.push(message); }
function read(file) { return fs.readFileSync(path.join(DOCS, file), "utf8"); }
function decodeEntities(value) { return value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">"); }
function fileFromRelative(baseFile, href) {
  const clean = href.split(/[?#]/)[0];
  if (!clean) return baseFile;
  const joined = path.posix.normalize(path.posix.join(path.posix.dirname(baseFile), clean));
  return joined;
}

try {
  verify(fs.existsSync(DOCS), "docs/ 尚未构建，请先 npm run build");
  const expected = ["index.html", ...pages.map(page => page.slug + ".html")];
  for (const file of expected) verify(fs.existsSync(path.join(DOCS, file)), "缺少页面 " + file);
  for (const asset of ["styles.css", "app.js", "favicon.svg"]) verify(fs.existsSync(path.join(DOCS, "assets", asset)), "缺少静态资源 assets/" + asset);
  verify(fs.existsSync(path.join(DOCS, ".nojekyll")), "缺少 .nojekyll（否则 GitHub Pages 可能忽略下划线路径）");

  // 离线搜索索引：JS 包装后仍必须是合法 JSON，且每条都能定位到真实页面和标题。
  const wrapped = read("search-index.js");
  const marker = "window.BLOCK_NOTES_INDEX = ";
  verify(wrapped.startsWith(marker), "search-index.js 的包装格式不符");
  const json = wrapped.trim().slice(marker.length).replace(/;\s*$/, "");
  const index = JSON.parse(json);
  verify(index.pages.length === pages.length, "索引页面数应为 " + pages.length + "，实际 " + index.pages.length);
  verify(index.sections.length > 90, "搜索分节过少：" + index.sections.length);
  const bySlug = new Map(pages.map(page => [page.slug, page]));
  for (const entry of index.pages) {
    verify(bySlug.has(entry.slug), "索引引用了未知页面 " + entry.slug);
    verify(entry.title && entry.summary && entry.minutes > 0 && entry.accent, "索引页面元数据不完整：" + entry.slug);
  }
  for (const entry of index.pages) verify(index.sections.some(section => section.p === entry.slug), "没有搜索分节的页面：" + entry.slug);
  for (const section of index.sections) {
    verify(bySlug.has(section.p), "搜索分节指向未知页面：" + section.p);
    const isContainer = index.sections.some(child => child.p === section.p && child.parent && child.parent === section.t);
    verify(typeof section.x === "string" && section.t && section.t.length > 1 && (isContainer || section.x.length > 8), "搜索分节标题或正文过短：" + section.p + " / " + section.t);
    verify(typeof section.a === "string", "搜索分节缺少锚点字段：" + section.t);
  }

  let filesChecked = 0, linksChecked = 0, idsChecked = 0, blocksChecked = 0;
  for (const file of expected) {
    const html = read(file);
    filesChecked += 1;
    verify(/^<!doctype html>/i.test(html) && /<html lang="zh-CN">/.test(html), file + ": 缺少 HTML5 文档声明或中文语言标记");
    verify(/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(html), file + ": 缺少响应式 viewport");
    verify(/<title>[^<]+<\/title>/.test(html) && /<meta name="description" content="[^"]+">/.test(html), file + ": 缺少标题或描述");
    verify(/<a class="skip-link" href="#main-content">/.test(html) && /id="main-content"/.test(html), file + ": 缺少跳至正文链接或目标");
    verify(!/\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/.test(html), file + ": 残留未转换的提示标记");
    verify(!/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(html), file + ": 出现异常控制字符");
    const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => decodeEntities(match[1]));
    const idSet = new Set(ids);
    verify(idSet.size === ids.length, file + ": 存在重复 id（" + ids.find((id, i) => ids.indexOf(id) !== i) + "）");
    idsChecked += ids.length;
    // 文档页所有正文标题都必须有唯一 id，右侧目录才能稳定跳转。
    if (file !== "index.html") {
      const article = (html.match(/<article class="doc-article prose">[\s\S]*?<\/article>/) || [""])[0];
      verify(article.length > 800, file + ": 未找到 Markdown 正文 article");
      const headingCount = (article.match(/<h[23][ >]/g) || []).length;
      const headingIds = (article.match(/<h[23] id="[^"]+"/g) || []).length;
      verify(headingCount === headingIds && headingCount >= 5, file + ": 正文 h2/h3 并非全部带唯一锚点 (" + headingIds + "/" + headingCount + ")");
      for (const match of article.matchAll(/id="([^"]+)"/g)) verify(idSet.has(decodeEntities(match[1])), file + ": 正文锚点未登记");
      // 该页在搜索索引中的非空锚点都必须真实存在于页面。
      for (const section of index.sections.filter(item => item.p === file.replace(/\.html$/, ""))) {
        if (section.a) verify(idSet.has(section.a), file + ": 搜索索引锚点不存在 #" + section.a);
      }
      if (html.includes('class="code-block"')) verify(html.includes('class="copy-code"') && /class="hljs language-/.test(html), file + ": 代码块缺少复制按钮或语法高亮标记");
    }
    const links = Array.from(html.matchAll(/\b(?:href|src)="([^"]+)"/g), match => decodeEntities(match[1]));
    for (const href of links) {
      if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
      linksChecked += 1;
      const [targetPath, targetHash] = href.split("#");
      const targetFile = fileFromRelative(file, targetPath);
      verify(!targetPath.startsWith("/") && !targetFile.startsWith("..") && fs.existsSync(path.join(DOCS, targetFile)), file + ": 站内链接指向不存在的文件 → " + href);
      if (targetHash) {
        const targetIds = new Set(Array.from(read(targetFile).matchAll(/\bid="([^"]+)"/g), match => decodeEntities(match[1])));
        let decoded = targetHash;
        try { decoded = decodeURIComponent(targetHash); } catch (error) { verify(false, file + ": 无法解码锚点 → " + href); }
        verify(targetIds.has(decoded), file + ": 链接锚点不存在 → " + href);
      }
    }
    for (const script of ["assets/app.js", "search-index.js"]) verify(html.includes('src="' + script + '"'), file + ": 未引用 " + script);
    verify(html.includes('href="assets/styles.css"'), file + ": 未引用主样式");
    blocksChecked += (html.match(/class="code-block"/g) || []).length;
  }

  // 首页与全站 SEO/分享文件
  const home = read("index.html");
  verify((home.match(/class="path-card(?: |")/g) || []).length === 3, "首页应有且仅有三张阅读路线卡");
  const chapterLinks = Array.from(home.matchAll(/class="path-chapter"[^>]*href="([^"]+)"/g), match => match[1]);
  verify(chapterLinks.length === pages.length, "首页应列出全部 " + pages.length + " 篇章节");
  for (const page of pages) verify(chapterLinks.includes(page.slug + ".html"), "首页阅读路线漏掉 " + page.slug + ".html");
  verify(/<svg[^>]*viewBox="0 0 720 580"/.test(home) && /class="firefly/.test(home), "首页缺少原创等距插画或萤火虫动效");
  verify(blocksChecked >= 13 && ["item", "display", "package"].every(slug => read(slug + ".html").includes('class="code-block"')), "核心示例页应渲染全部可复制代码块");
  const sitemap = read("sitemap.xml");
  for (const file of expected) verify(sitemap.includes("<loc>" + site.url + "/" + (file === "index.html" ? "" : file) + "</loc>"), "sitemap.xml 缺少 " + file);
  const robots = read("robots.txt");
  verify(robots.includes("Sitemap: " + site.url + "/sitemap.xml"), "robots.txt 未声明 sitemap");


  // 界面术语回归：先剥掉代码、SVG 与标签，只扫描读者实际看见的正文与模板文案。
  // 插件名、文件名、快捷键字母和技术缩写可以保留英文；已由官方简体语言包汉化的界面词统一用中文。
  function visibleProse(html) {
    return decodeEntities(html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
      .replace(/<pre\b[\s\S]*?<\/pre>/gi, " ").replace(/<code\b[\s\S]*?<\/code>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  }
  const legacyUi = [
    [/\bBox UV\b/i, "箱型 UV"], [/\bPer[- ]face(?: UV)?\b/i, "逐面 UV"], [/\bInflate\b/i, "膨胀"], [/\bMirror Painting\b/i, "镜像绘画"],
    [/\bLock Alpha(?: Channel)?\b/i, "锁定 Alpha 通道"], [/\bPainting Grid\b/i, "绘画网格"], [/\bParent Model\b/i, "父级模型"], [/\b(?:Third|First) Person\b/i, "第三人称／第一人称"],
    [/\bAction Control\b/i, "动作控制"], [/\bVertex Snap\b/i, "顶点捕捉"], [/\bGraph Editor\b/i, "图像编辑器"], [/\bPLAIN TEXT\b/, "纯文本"], [/\b(?:NOTE|TIP|WARNING|IMPORTANT|CAUTION)\b/, "提示框中文角标"],
    [/\b(?:Display|Paint|Edit|Animate) mode\b/i, "显示调整／绘画／编辑／动画模式"], [/\b(?:Textured|Wireframe|Translation|Inflate|Flip)\b/, "已汉化的界面名词"],
  ];
  const canonicalUi = ["编辑模式", "绘画模式", "显示调整", "动画模式", "箱型 UV", "逐面 UV", "膨胀", "旋转", "偏移", "缩放", "第三人称右手", "第一人称右手", "掉落物", "展示框", "镜像绘画", "锁定 Alpha 通道", "绘画网格", "动作控制", "顶点捕捉"];
  let allProse = "";
  for (const file of expected) {
    const prose = visibleProse(read(file));
    allProse += " " + prose;
    for (const [pattern, label] of legacyUi) verify(!pattern.test(prose), file + ": 正文仍用英文称已汉化的界面术语「" + label + "」");
  }
  for (const term of canonicalUi) verify(allProse.includes(term), "全站正文缺少官方中文术语：" + term);
  const tipsMeta = pages.find(page => page.slug === "tips");
  verify(tipsMeta.group === "进阶" && tipsMeta.sources.length === 9, "效率技巧页应归入进阶路线并列出九条可追溯来源");
  const tipsRaw = read("tips.html");
  for (const source of tipsMeta.sources) verify(tipsRaw.includes('href="' + source.url + '"'), "效率技巧页缺少来源链接：" + source.url);
  verify(tipsMeta.sources.every(source => /[\u4e00-\u9fff]/.test(source.label)), "效率技巧来源的展示标题应使用中文概述");
  verify(!tipsRaw.includes("callout__en") && !tipsRaw.includes("PLAIN TEXT") && tipsRaw.includes('<span class="code-block__lang">纯文本</span>'), "效率技巧页模板残留英文标签或缺少中文代码语言标签");
  const treated = visibleProse(read("item.html")) + " " + visibleProse(read("display.html")) + " " + visibleProse(read("package.html"));
  verify(!/\bDisplay (?:mode|panel|problem|settings)\b/i.test(treated), "物品与资源包正文不应把显示调整模式残留为旧英文");
  console.log("Static checks: " + filesChecked + " HTML files · " + idsChecked + " unique ids · " + linksChecked + " internal links/assets · " + blocksChecked + " code blocks · " + index.sections.length + " search sections");
  if (failures.length) { for (const failure of failures) console.error("  FAIL " + failure); console.error("Failed: " + failures.length + " static check(s)"); process.exitCode = 1; }
  else console.log("All static checks passed.");
} catch (error) {
  console.error("Static check error: " + (error && error.stack ? error.stack : String(error)));
  process.exitCode = 1;
}
