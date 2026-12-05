/* =========================================================
   thigastech — projects-portfolio
   Comportamento compartilhado: idioma (EN/PT), cabeçalho,
   revelação ao rolar, índice da página e leitura do README.

   O idioma inicial é definido por um script curto no <head>
   de cada página (evita piscar o idioma errado). A chave do
   localStorage é a mesma do portfólio principal, então a
   escolha feita lá vale aqui também (quando estão no mesmo
   domínio).
   ========================================================= */

(() => {
  "use strict";

  /* Endereço do portfólio principal. Ajuste quando ele for publicado. */
  const PORTFOLIO_URL = "https://thigastech.github.io/portfolio/";

  const LANG_KEY = "portfolio-lang";
  const LANGS = ["en", "pt"];
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  /* ---------- Idioma ---------- */
  const currentLang = () => (LANGS.includes(root.dataset.lang) ? root.dataset.lang : "en");

  function applyLang(lang, { save = false } = {}) {
    if (!LANGS.includes(lang)) lang = "en";
    root.dataset.lang = lang;
    root.lang = lang === "pt" ? "pt-BR" : "en";

    const title = root.dataset[lang === "pt" ? "titlePt" : "titleEn"];
    if (title) document.title = title;
    const desc = $('meta[name="description"]');
    const descText = desc && desc.dataset[lang === "pt" ? "pt" : "en"];
    if (descText) desc.setAttribute("content", descText);

    $$("[data-aria-en]").forEach((el) => {
      el.setAttribute("aria-label", el.dataset[lang === "pt" ? "ariaPt" : "ariaEn"]);
    });
    $$(".lang-switch__btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });

    if (save) {
      try { localStorage.setItem(LANG_KEY, lang); } catch { /* armazenamento indisponível */ }
    }
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }

  $$(".lang-switch__btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.lang, { save: true }));
  });
  applyLang(currentLang());

  /* ---------- Links e ano ---------- */
  $$("[data-portfolio-link]").forEach((a) => { a.href = PORTFOLIO_URL; });
  $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Cabeçalho: borda ao rolar e barra de progresso ---------- */
  const header = $(".header");
  const bar = $(".progress span");
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
    }
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Revelação ao rolar ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Brilho que segue o ponteiro nos cards ---------- */
  $$(".project").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Índice: destaca a seção visível ---------- */
  const tocLinks = $$(".toc__link");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const visible = new Set();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
      const first = [...byId.keys()].find((id) => visible.has(id));
      if (first) tocLinks.forEach((a) => a.classList.toggle("is-active", a === byId.get(first)));
    }, { rootMargin: "-20% 0px -55% 0px" });
    byId.forEach((_, id) => { const sec = document.getElementById(id); if (sec) spy.observe(sec); });
  }

  /* =========================================================
     README: carrega o arquivo .md da pasta do projeto e o
     converte em HTML. Conversor pequeno e restrito ao que os
     READMEs deste repositório usam: títulos, parágrafos, listas,
     tabelas, citações, blocos de código, linhas e ênfases.
     Todo texto é escapado antes da formatação.
     ========================================================= */
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function safeHref(href) {
    const h = href.trim();
    if (/^(https?:)?\/\//i.test(h) || h.startsWith("#") || h.startsWith("./") || h.startsWith("../") || /^[\w.-]+(\/[\w.-]+)*(#[\w-]+)?$/.test(h)) return h;
    return null;
  }

  function inline(text) {
    const codes = [];
    let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = escapeHtml(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => {
      const ok = safeHref(href.replace(/&amp;/g, "&"));
      if (!ok) return label;
      const ext = /^(https?:)?\/\//i.test(ok);
      return `<a href="${escapeHtml(ok)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>");
    s = s.replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
  }

  const splitRow = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));

  function markdownToHtml(md) {
    const lines = md.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;
    const isBlockStart = (l) => /^(#{1,6}\s|```|>|\s*[-*]\s|\s*\d+\.\s|\|)/.test(l) || /^(-{3,}|\*{3,})\s*$/.test(l);

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      if (line.startsWith("```")) {
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
        i++;
        out.push(`<pre><code>${escapeHtml(buf.join("\n"))}</code></pre>`);
        continue;
      }
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        const level = Math.min(h[1].length, 4);
        out.push(`<h${level}>${inline(h[2])}</h${level}>`);
        i++;
        continue;
      }
      if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
      if (line.startsWith(">")) {
        const buf = [];
        while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""));
        out.push(`<blockquote>${inline(buf.join(" "))}</blockquote>`);
        continue;
      }
      if (line.trim().startsWith("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        const head = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(splitRow(lines[i++]));
        const th = head.every((c) => !c) ? "" : `<thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>`;
        const tb = rows.map((r) => `<tr>${head.map((_, k) => `<td>${inline(r[k] || "")}</td>`).join("")}</tr>`).join("");
        out.push(`<div class="table-wrap"><table>${th}<tbody>${tb}</tbody></table></div>`);
        continue;
      }
      const list = line.match(/^\s*([-*]|\d+\.)\s+/);
      if (list) {
        const ordered = /\d/.test(list[1]);
        const items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          let item = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, "");
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) item += " " + lines[i++].trim();
          items.push(`<li>${inline(item)}</li>`);
        }
        out.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
        continue;
      }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++].trim());
      if (!buf.length) { buf.push(line.trim()); i++; }
      out.push(`<p>${inline(buf.join(" "))}</p>`);
    }
    return out.join("\n");
  }

  const readme = $("#readme");
  const toggle = $("#readme-toggle");
  if (readme && toggle) {
    const cache = new Map();
    const msg = {
      loading: { en: "Loading the README…", pt: "Carregando o README…" },
      error: {
        en: "The README could not be loaded here. Open the file directly with the link above.",
        pt: "Não foi possível carregar o README aqui. Abra o arquivo diretamente pelo link acima.",
      },
    };

    async function render() {
      const lang = currentLang();
      const src = readme.dataset[lang === "pt" ? "srcPt" : "srcEn"];
      readme.innerHTML = `<p class="readme__status">${msg.loading[lang]}</p>`;
      try {
        if (!cache.has(src)) {
          const res = await fetch(src, { cache: "no-cache" });
          if (!res.ok) throw new Error(String(res.status));
          cache.set(src, await res.text());
        }
        if (currentLang() !== lang) return; // o idioma mudou durante o carregamento
        readme.innerHTML = markdownToHtml(cache.get(src));
        // o link para o README do outro idioma troca o idioma da página
        const other = lang === "pt" ? "en" : "pt";
        const otherSrc = readme.dataset[other === "pt" ? "srcPt" : "srcEn"];
        $$("a", readme).forEach((a) => {
          if (a.getAttribute("href") === otherSrc) {
            a.addEventListener("click", (e) => { e.preventDefault(); applyLang(other, { save: true }); });
          }
        });
      } catch {
        readme.innerHTML = `<p class="readme__status">${msg.error[lang]}</p>`;
      }
    }

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      readme.hidden = open;
      if (!open) render();
    });
    document.addEventListener("langchange", () => { if (!readme.hidden) render(); });
  }
})();
