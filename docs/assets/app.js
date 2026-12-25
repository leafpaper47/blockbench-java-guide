(function () {
  "use strict";
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // ---------- Theme: saved choice wins, otherwise follow the OS ----------
  const themeToggle = $("[data-theme-toggle]");
  const themeMeta = $("meta[name=theme-color]");
  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0e1c18" : "#f4eedf");
    if (themeToggle) {
      const label = theme === "dark" ? "切换到浅色主题" : "切换到深色主题";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }
  }
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("blocknotes-theme", next); } catch (error) {}
    });
  }
  colorScheme.addEventListener("change", (event) => {
    try { if (!localStorage.getItem("blocknotes-theme")) applyTheme(event.matches ? "dark" : "light"); } catch (error) {}
  });

  // ---------- Sticky header, reading progress and TOC highlighting ----------
  const header = $("[data-site-header]");
  const progress = $(".reading-progress");
  const article = $(".doc-article");
  const toc = $(".toc");
  const tocLinks = $$("[data-toc-link]");
  const tocTargets = tocLinks.map(link => {
    try { return document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1))); } catch (error) { return null; }
  });
  let ticking = false;
  let activeTocIndex = -1;
  function keepActiveTocVisible(index) {
    // 长目录在自己的栏内滚动，避免当前章节的高亮落到屏幕下方。
    if (!toc || toc.scrollHeight <= toc.clientHeight + 1) return;
    const box = toc.getBoundingClientRect();
    const linkBox = tocLinks[index].getBoundingClientRect();
    const padding = 16;
    if (linkBox.top < box.top + padding) toc.scrollTop += linkBox.top - (box.top + padding);
    else if (linkBox.bottom > box.bottom - padding) toc.scrollTop += linkBox.bottom - (box.bottom - padding);
  }
  function updateReadingUi() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (article && progress) {
      const top = article.getBoundingClientRect().top + y;
      const headerHeight = header ? header.offsetHeight : 0;
      const start = top - headerHeight;
      const end = top + article.offsetHeight - window.innerHeight;
      let fraction = 0;
      if (end <= start) fraction = y >= start ? 1 : 0;
      else fraction = clamp((y - start) / (end - start), 0, 1);
      progress.style.transform = "scaleX(" + fraction.toFixed(4) + ")";
    }
    if (tocLinks.length) {
      const marker = (header ? header.offsetHeight : 0) + Math.min(140, window.innerHeight * 0.22);
      let currentIndex = 0;
      for (let i = 0; i < tocTargets.length; i += 1) {
        const target = tocTargets[i];
        if (target && target.getBoundingClientRect().top <= marker) currentIndex = i;
      }
      tocLinks.forEach((link, i) => {
        const active = i === currentIndex;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
      });
      if (currentIndex !== activeTocIndex) {
        activeTocIndex = currentIndex;
        keepActiveTocVisible(currentIndex);
      }
    }
  }
  function requestReadingUpdate() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateReadingUi); }
  }
  window.addEventListener("scroll", requestReadingUpdate, { passive: true });
  window.addEventListener("resize", requestReadingUpdate);
  window.addEventListener("load", requestReadingUpdate, { once: true });
  updateReadingUi();

  // ---------- Mobile chapter drawer ----------
  const navToggle = $("[data-nav-toggle]");
  const sidebar = $("#sidebar");
  function setNav(open, returnFocus) {
    document.body.classList.toggle("nav-open", open);
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "关闭章节目录" : "打开章节目录");
    }
    if (open && sidebar) {
      const closeButton = $(".sidebar__close", sidebar);
      if (closeButton) closeButton.focus({ preventScroll: true });
    } else if (returnFocus && navToggle) navToggle.focus({ preventScroll: true });
  }
  if (navToggle) navToggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  $$("[data-nav-close]").forEach(element => element.addEventListener("click", () => setNav(false, true)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open") && !document.querySelector("dialog[open]")) setNav(false, true);
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 960 && document.body.classList.contains("nav-open")) setNav(false); });

  // ---------- Original isometric study: texture / solid / wireframe ----------
  const heroStage = $("#hero-stage");
  if (heroStage) {
    const modeButtons = $$(".mode-btn");
    const caption = $("[data-mode-caption]");
    const captions = { textured: "纹理 · 贴图与材质", solid: "实体 · 纯色体块", wireframe: "线框 · 结构轮廓" };
    modeButtons.forEach(button => {
      button.addEventListener("click", () => {
        const mode = button.dataset.mode;
        heroStage.dataset.mode = mode;
        modeButtons.forEach(item => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", active ? "true" : "false");
        });
        if (caption) caption.textContent = captions[mode] || "";
      });
    });
  }

  // ---------- Copy a fenced code block ----------
  $$(".copy-code").forEach(button => {
    let timer = null;
    button.addEventListener("click", async () => {
      const block = button.closest(".code-block");
      const code = block ? block.querySelector("code") : null;
      if (!code) return;
      const text = code.textContent || "";
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch (error) {}
      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.left = "-9999px";
        helper.style.top = "0";
        document.body.appendChild(helper);
        helper.select();
        try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
        helper.remove();
        button.focus({ preventScroll: true });
      }
      const label = button.querySelector("span");
      window.clearTimeout(timer);
      button.classList.toggle("is-copied", copied);
      button.setAttribute("aria-label", copied ? "已复制这段代码" : "复制失败，请手动选择代码");
      if (label) label.textContent = copied ? "已复制" : "复制失败";
      timer = window.setTimeout(() => {
        button.classList.remove("is-copied");
        button.setAttribute("aria-label", "复制这段代码");
        if (label) label.textContent = "复制";
      }, 1900);
    });
  });

  // ---------- Offline full-text search over the Markdown index ----------
  const dialog = $("#search-dialog");
  if (dialog) {
    const input = $("#search-input");
    const results = $("#search-results");
    const count = $("#search-count");
    const data = window.BLOCK_NOTES_INDEX || { pages: [], sections: [] };
    const pageBySlug = new Map(data.pages.map((page, order) => [page.slug, { ...page, order }]));
    const emptyMarkup = results.innerHTML;
    const initialChips = $(".search-chips", results);
    const chipsHtml = initialChips ? initialChips.outerHTML : "";
    const RESULT_LIMIT = 24;
    const state = { items: [], index: -1, query: "" };

    function escapeHtml(value) {
      return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    function termsFor(query) {
      return Array.from(new Set(query.toLowerCase().split(/\s+/).filter(Boolean))).sort((a, b) => b.length - a.length);
    }
    function paint(text, terms) {
      if (!terms.length) return escapeHtml(text);
      const pattern = new RegExp("(" + terms.map(escapeRegExp).join("|") + ")", "gi");
      const wanted = new Set(terms);
      return String(text).split(pattern).map(part => wanted.has(part.toLowerCase()) ? "<mark>" + escapeHtml(part) + "</mark>" : escapeHtml(part)).join("");
    }
    function snippetFor(text, terms) {
      const clean = String(text || "").replace(/\s+/g, " ").trim();
      if (!clean) return "";
      const lower = clean.toLowerCase();
      let first = -1;
      terms.forEach(term => { const at = lower.indexOf(term); if (at !== -1 && (first === -1 || at < first)) first = at; });
      let start = Math.max(0, first > 58 ? first - 44 : 0);
      const width = 158;
      let excerpt = clean.slice(start, start + width);
      if (start > 0) excerpt = "…" + excerpt;
      if (start + width < clean.length) excerpt += "…";
      return paint(excerpt, terms);
    }
    function hrefFor(section) {
      return section.p + ".html" + (section.a ? "#" + encodeURIComponent(section.a) : "");
    }

    function setActive(index, scrollIntoView) {
      if (!state.items.length) return;
      state.index = (index + state.items.length) % state.items.length;
      $$(".search-result", results).forEach((element, i) => {
        const active = i === state.index;
        element.setAttribute("aria-selected", active ? "true" : "false");
        if (active) {
          input.setAttribute("aria-activedescendant", element.id);
          if (scrollIntoView && typeof element.scrollIntoView === "function") element.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function runSearch(rawQuery) {
      const raw = String(rawQuery || "").trim();
      state.query = raw;
      if (!raw) {
        state.items = []; state.index = -1;
        results.innerHTML = emptyMarkup;
        count.textContent = "输入关键词开始搜索";
        input.removeAttribute("aria-activedescendant");
        return;
      }
      const terms = termsFor(raw);
      const phrase = raw.toLowerCase();
      const found = [];
      data.sections.forEach((section, order) => {
        const page = pageBySlug.get(section.p);
        if (!page) return;
        const title = String(section.t || "").toLowerCase();
        const parent = String(section.parent || "").toLowerCase();
        const body = String(section.x || "").toLowerCase();
        const pageTitle = (page.title + " " + page.short + " " + page.nav + " " + page.summary).toLowerCase();
        let score = 0;
        let allPresent = true;
        for (const term of terms) {
          const inTitle = title.includes(term);
          const inParent = parent.includes(term);
          const inBody = body.includes(term);
          const inPage = pageTitle.includes(term);
          if (!(inTitle || inParent || inBody || inPage)) { allPresent = false; break; }
          if (inTitle) score += title === term ? 170 : title.startsWith(term) ? 86 : 62;
          if (inPage) score += 20;
          if (inParent) score += 12;
          let at = body.indexOf(term);
          let hits = 0;
          while (at !== -1 && hits < 8) { score += Math.min(3, hits + 1); hits += 1; at = body.indexOf(term, at + term.length); }
        }
        if (!allPresent) return;
        if (title.includes(phrase)) score += title === phrase ? 190 : title.startsWith(phrase) ? 74 : 46;
        if (parent.includes(phrase)) score += 24;
        if (body.includes(phrase)) score += 20;
        if (pageTitle.includes(phrase)) score += 10;
        found.push({ section, page, score, order });
      });
      found.sort((a, b) => b.score - a.score || a.page.order - b.page.order || a.order - b.order);
      const total = found.length;
      state.items = [];
      state.index = -1;
      if (!total) {
        results.innerHTML = '<div class="search-empty"><strong>还没有这一条</strong><p>没有找到与「' + escapeHtml(raw) + '」相关的段落。换个更短的词试试：</p>' + chipsHtml + "</div>";
        count.textContent = "0 个结果";
        input.removeAttribute("aria-activedescendant");
        return;
      }
      const markup = found.slice(0, RESULT_LIMIT).map((hit, i) => {
        const s = hit.section;
        const p = hit.page;
        const where = "第 " + p.chapter + " 帖 · " + escapeHtml(p.title) + (s.parent ? " / " + escapeHtml(s.parent) : "");
        state.items.push({ section: s, page: p, href: hrefFor(s) });
        return [
          '<a class="search-result" role="option" id="search-result-' + i + '" data-result-index="' + i + '" aria-selected="false" style="--result-accent:' + p.accent + '" href="' + hrefFor(s) + '">',
          '<span class="search-result__mark" aria-hidden="true">' + p.chapter + "</span>",
          '<span class="search-result__main"><span class="search-result__where">' + where + '</span><span class="search-result__title">' + paint(s.t, terms) + '</span><span class="search-result__snippet">' + snippetFor(s.x, terms) + "</span></span>",
          "</a>",
        ].join("");
      }).join("");
      results.innerHTML = markup;
      count.textContent = "找到 " + total + " 个结果" + (total > RESULT_LIMIT ? " · 先看前 " + RESULT_LIMIT + " 条，试试更具体的关键词" : "");
      setActive(0, false);
    }

    function openSearch(trigger) {
      if (!dialog.open) dialog.showModal();
      document.body.classList.add("search-open");
      input.setAttribute("aria-expanded", "true");
      if (state.items.length && state.index >= 0) setActive(state.index, false);
      window.requestAnimationFrame(() => { input.focus(); input.select(); });
    }
    function closeSearch() {
      if (dialog.open) dialog.close();
    }
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-haspopup", "listbox");
    $$("[data-search-open]").forEach(button => button.addEventListener("click", () => openSearch(button)));
    dialog.addEventListener("close", () => {
      document.body.classList.remove("search-open");
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    });
    dialog.addEventListener("click", event => { if (event.target === dialog) closeSearch(); });
    dialog.addEventListener("keydown", event => { if (event.key === "Escape") { event.preventDefault(); closeSearch(); } });
    dialog.addEventListener("cancel", event => { event.preventDefault(); closeSearch(); });
    input.addEventListener("input", () => runSearch(input.value));
    input.addEventListener("keydown", event => {
      if (event.key === "ArrowDown") { event.preventDefault(); setActive(state.index + 1, true); }
      else if (event.key === "ArrowUp") { event.preventDefault(); setActive(state.index - 1, true); }
      else if (event.key === "Enter" && state.items.length && state.index >= 0) {
        event.preventDefault();
        const destination = state.items[state.index].href;
        closeSearch();
        window.location.href = destination;
      }
    });
    results.addEventListener("click", event => {
      const chip = event.target.closest("[data-search-chip]");
      if (chip) {
        event.preventDefault();
        input.value = chip.dataset.searchChip;
        runSearch(input.value);
        input.focus();
        return;
      }
      const hit = event.target.closest(".search-result");
      if (hit) closeSearch();
    });
    // 只有指针真实移动才切换高亮；否则列表在静止鼠标下方重绘时会抢走键盘选中项。
    results.addEventListener("pointermove", event => {
      const hit = event.target.closest(".search-result");
      if (!hit) return;
      const index = Number(hit.dataset.resultIndex);
      if (index !== state.index) setActive(index, false);
    });
    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) { input.focus(); input.select(); } else openSearch(null);
      }
    });
  }
})();
