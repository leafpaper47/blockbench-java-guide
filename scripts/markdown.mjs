import { Marked } from "marked";
import hljs from "highlight.js";

export const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const decode = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "\u0027").replace(/&amp;/g, "&");
const stripTags = (s) => decode(String(s).replace(/<[^>]*>/g, ""));

export function slugify(text) {
  return text.normalize("NFKC").toLowerCase().trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "section";
}

const ALERTS = {
  NOTE: { cls: "note", icon: "i", zh: "旁注", en: "NOTE" },
  TIP: { cls: "tip", icon: "✦", zh: "小窍门", en: "TIP" },
  WARNING: { cls: "warn", icon: "!", zh: "当心", en: "WARNING" },
  IMPORTANT: { cls: "warn", icon: "!", zh: "重要", en: "IMPORTANT" },
  CAUTION: { cls: "warn", icon: "!", zh: "当心", en: "CAUTION" },
};

const COPY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5.2" y="5.2" width="8" height="8" rx="1.4"/><path d="M10.8 5.2V3.7a1.4 1.4 0 0 0-1.4-1.4H3.7a1.4 1.4 0 0 0-1.4 1.4v5.7a1.4 1.4 0 0 0 1.4 1.4h1.5"/></svg>';

export function extractTitle(markdown) {
  const match = markdown.match(/^#\s+(.+)\s*$/m);
  const raw = match ? match[1].trim() : "未命名手帖";
  const title = stripTags(raw.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1"));
  const body = markdown.replace(/^#\s+.+\s*\n?/m, "").trimStart();
  return { title, body };
}

export function renderMarkdown(markdown, options = {}) {
  const toc = [];
  const used = new Map();
  let leadDone = false;

  const renderer = {
    heading(token) {
      const depth = token.depth;
      const inner = this.parser.parseInline(token.tokens);
      if (depth === 1) return "<h1 class=\"doc-title\">" + inner + "</h1>\n";
      const plain = stripTags(inner).trim();
      const base = slugify(plain);
      const count = used.get(base) || 0;
      used.set(base, count + 1);
      const id = count ? base + "-" + (count + 1) : base;
      if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain });
      const anchor = depth <= 3 ? '<a class="heading-anchor" href="#' + id + '" aria-label="链接到这一节">#</a>' : "";
      return "<h" + depth + ' id="' + id + '">' + inner + anchor + "</h" + depth + ">\n";
    },
    blockquote(token) {
      let inner = this.parser.parse(token.tokens).trim();
      const alert = inner.match(/^<p>\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\](?:<\/p>\s*|\s+)/);
      if (alert) {
        const meta = ALERTS[alert[1]];
        inner = inner.slice(alert[0].length);
        return '<aside class="callout callout--' + meta.cls + '" role="note"><div class="callout__title"><span class="callout__icon" aria-hidden="true">' + meta.icon + '</span>' + meta.zh + '<span class="callout__en">' + meta.en + '</span></div><div class="callout__body">' + inner + "</div></aside>\n";
      }
      if (inner.includes("本页依据")) return '<aside class="basis-note">' + inner + "</aside>\n";
      if (!leadDone) { leadDone = true; return '<div class="lead">' + inner + "</div>\n"; }
      return token.raw || inner;
    },
    code(token) {
      const raw = token.text.replace(/\n$/, "");
      const lang = String(token.lang || "text").trim().split(/\s+/)[0].toLowerCase();
      const known = lang && lang !== "text" && hljs.getLanguage(lang);
      const highlighted = known ? hljs.highlight(raw, { language: lang, ignoreIllegals: true }).value : escapeHtml(raw);
      const safeLang = escapeHtml(lang.replace(/[^a-z0-9-]/gi, "") || "text");
      const label = lang === "json" ? "JSON" : lang === "text" ? "PLAIN TEXT" : lang.toUpperCase();
      return '<div class="code-block"><div class="code-block__bar"><span class="code-block__lang">' + escapeHtml(label) + '</span><button class="copy-code" type="button" aria-label="复制这段代码" title="复制代码">' + COPY_ICON + '<span>复制</span></button></div><pre tabindex="0" aria-label="' + escapeHtml(label) + '代码块"><code class="hljs language-' + safeLang + '">' + highlighted + "</code></pre></div>\n";
    },
    table(token) {
      const head = token.header.map((cell, i) => {
        const align = token.align && token.align[i] ? ' style="text-align:' + token.align[i] + '"' : "";
        return "<th" + align + ">" + this.parser.parseInline(cell.tokens) + "</th>";
      }).join("");
      const rows = token.rows.map(row => "<tr>" + row.map((cell, i) => {
        const align = token.align && token.align[i] ? ' style="text-align:' + token.align[i] + '"' : "";
        return "<td" + align + ">" + this.parser.parseInline(cell.tokens) + "</td>";
      }).join("") + "</tr>").join("");
      const cols = Math.max(1, Math.min(8, token.header.length));
      return '<div class="table-wrap" tabindex="0" role="region" aria-label="表格，可横向滚动"><table class="table--cols-' + cols + '"><thead><tr>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>\n";
    },
    link(token) {
      const external = /^https?:\/\//.test(token.href);
      const title = token.title ? ' title="' + escapeHtml(token.title) + '"' : "";
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + escapeHtml(token.href) + '"' + title + attrs + ">" + this.parser.parseInline(token.tokens) + "</a>";
    },
  };

  const parser = new Marked({ gfm: true, renderer, ...options });
  const html = parser.parse(markdown);
  return { html, toc };
}

export function readingStats(markdown) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#>*_`|\-]/g, " ");
  const cjk = (plain.match(/[\u3400-\u9fff]/g) || []).length;
  const words = (plain.match(/[A-Za-z0-9]+(?:[._/-][A-Za-z0-9]+)*/g) || []).length;
  const units = cjk + words;
  const minutes = Math.max(1, Math.ceil(units / 310));
  return { units, minutes };
}

export function cleanMarkdown(markdown) {
  return markdown
    .replace(/```[a-z0-9-]*\n?/gi, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/\[!(?:NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/g, " ")
    .replace(/^\s{0,3}(?:#{1,6}|[-*+]|\d+\.)\s+/gm, " ")
    .replace(/[>*_`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
