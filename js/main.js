/* ==========================================================
   Revival: логика сайта
   Язык, конфиг, меню, анимации, рендер FAQ / Guides
   ========================================================== */
(function () {
  "use strict";

  const CFG = window.REVIVAL_CONFIG || {};
  const DICT = window.REVIVAL_I18N || { en: {} };
  const PAGE = document.body.dataset.page || "";
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Язык ---------- */
  const LANGS = ["en", "ru", "es", "it", "fr"];
  const LOCALES = { en: "en-US", ru: "ru-RU", es: "es-ES", it: "it-IT", fr: "fr-FR" };
  let lang = (function () {
    try {
      const saved = localStorage.getItem("rv-lang");
      if (LANGS.includes(saved)) return saved;
    } catch (e) {}
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS.includes(nav) ? nav : "en";
  })();

  const t = (key, vars) => {
    let s = (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]) || key;
    if (vars) Object.keys(vars).forEach((k) => (s = s.replace("{" + k + "}", vars[k])));
    return s;
  };
  const pick = (obj) => (obj ? obj[lang] || obj.en || "" : "");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Мини-разметка в ответах: пустая строка = абзац, [текст](ссылка) = ссылка, cfg:ключ = значение из config.js */
  function rich(text) {
    return String(text)
      .split(/\n\n/)
      .map((p) => "<p>" + esc(p).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, label, href) => {
        if (href.startsWith("cfg:")) href = CFG[href.slice(4)] || "#";
        const ext = /^https?:/.test(href);
        return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
      }) + "</p>")
      .join("");
  }

  /* ---------- Иконки ---------- */
  const ICONS = {
    toybox: '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    shop: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8C10 8 8 7.5 7.5 6s1.2-2.6 2.6-1.8C11.6 5 12 8 12 8Zm0 0c2 0 4-.5 4.5-2s-1.2-2.6-2.6-1.8C12.4 5 12 8 12 8Z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4V5Z"/>',
    download: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"/>',
    check: '<path d="m5 12.5 5 5L19 7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    disk: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    play: '<path d="M8 5v14l11-7L8 5Z"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  const icon = (name, cls) =>
    '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";

  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach((el) => {
      if (el.dataset.done) return;
      el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, el.dataset.iconClass));
      el.dataset.done = "1";
    });
  }

  /* ---------- Разбивка заголовка на буквы для анимации ---------- */
  function splitLetters(el) {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let i = 0;
    text.split(" ").forEach((w, wi, arr) => {
      const word = document.createElement("span");
      word.className = "word";
      word.setAttribute("aria-hidden", "true");
      Array.from(w).forEach((ch) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.style.setProperty("--i", i++);
        s.textContent = ch;
        word.appendChild(s);
      });
      el.appendChild(word);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }

  /* ---------- Применение статических строк и конфига ---------- */
  function fmtDate(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" });
  }

  function applyStatic() {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
      if (el.hasAttribute("data-split")) splitLetters(el);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));

    document.querySelectorAll("[data-cfg]").forEach((el) => {
      const k = el.dataset.cfg;
      el.textContent = k === "updated" ? fmtDate(CFG.updated) : CFG[k] || "";
    });
    document.querySelectorAll("[data-href]").forEach((el) => {
      el.setAttribute("href", CFG[el.dataset.href] || "#");
      if (/^https?:/.test(CFG[el.dataset.href] || "")) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    });

    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    hydrateIcons();
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem("rv-lang", lang); } catch (e) {}
    applyStatic();
    renderDynamic();
  }

  /* ---------- Шапка и меню ---------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    const nav = document.getElementById("nav");
    const toggle = document.querySelector(".nav-toggle");

    const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    document.querySelectorAll(".nav__link").forEach((a) => {
      if (a.dataset.nav === PAGE) a.setAttribute("aria-current", "page");
    });

    if (toggle && nav) {
      toggle.innerHTML = icon("menu");
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.innerHTML = icon(open ? "close" : "menu");
      });
      nav.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = icon("menu");
        }
      });
    }

    document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  }

  /* ---------- Появление при скролле ---------- */
  let io = null;
  function observeReveals() {
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window) || REDUCE) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
    }
    document.querySelectorAll(".stagger").forEach((c) => {
      Array.from(c.children).forEach((child, i) => {
        if (child.classList.contains("reveal") && !child.style.getPropertyValue("--d")) child.style.setProperty("--d", i * 0.08 + "s");
      });
    });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Конфетти при нажатии на Download ---------- */
  function confetti(x, y) {
    if (REDUCE) return;
    const canvas = document.createElement("canvas");
    canvas.className = "confetti";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const colors = ["#ff2a4a", "#ffcf33", "#3f6bff", "#ffffff"];
    const parts = Array.from({ length: 70 }, () => {
      const a = Math.random() * Math.PI * 2;
      const v = 5 + Math.random() * 9;
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[(Math.random() * colors.length) | 0] };
    });
    let frames = 0;
    (function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => {
        p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
      });
      if (++frames < 110) requestAnimationFrame(tick); else canvas.remove();
    })();
  }
  function initDownload() {
    document.querySelectorAll("[data-download]").forEach((a) =>
      a.addEventListener("click", (e) => confetti(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2))
    );
  }

  /* ---------- Данные ---------- */
  const cache = {};
  function load(path) {
    if (!cache[path]) {
      cache[path] = fetch(path).then((r) => {
        if (!r.ok) throw new Error(path + " " + r.status);
        return r.json();
      });
    }
    return cache[path];
  }
  const failed = (el) => { if (el) el.innerHTML = '<p class="empty">' + esc(t("err.load")) + "</p>"; };

  /* ---------- Аккордеон ---------- */
  const openIds = new Set();

  function qaHTML(item) {
    return (
      '<div class="qa reveal' + (openIds.has(item.id) ? " is-open" : "") + '" id="' + esc(item.id) + '">' +
      '<h3><button class="qa__q" type="button" id="q-' + esc(item.id) + '" aria-expanded="' + openIds.has(item.id) + '" aria-controls="a-' + esc(item.id) + '">' +
      "<span>" + esc(pick(item.q)) + '</span><span class="qa__icon" aria-hidden="true"></span></button></h3>' +
      '<div class="qa__a" id="a-' + esc(item.id) + '" role="region" aria-labelledby="q-' + esc(item.id) + '"><div><div class="qa__body">' +
      rich(pick(item.a)) + "</div></div></div></div>"
    );
  }

  function bindAccordion(container) {
    if (container.dataset.bound) return;
    container.dataset.bound = "1";
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".qa__q");
      if (!btn) return;
      const qa = btn.closest(".qa");
      const open = !qa.classList.contains("is-open");
      qa.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      open ? openIds.add(qa.id) : openIds.delete(qa.id);
    });
  }

  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const qa = document.getElementById(id);
    if (qa && qa.classList.contains("qa")) {
      openIds.add(id);
      qa.classList.add("is-open");
      qa.querySelector(".qa__q").setAttribute("aria-expanded", "true");
      setTimeout(() => qa.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" }), 250);
    }
  }

  /* ---------- FAQ (полная страница) ---------- */
  function renderFaq(data) {
    const root = document.getElementById("faq");
    const chips = document.getElementById("faq-chips");
    if (!root) return;
    if (chips) {
      chips.innerHTML = data.categories.map((c) => '<a class="chip" href="#cat-' + esc(c.id) + '">' + esc(pick(c.title)) + "</a>").join("");
    }
    root.innerHTML = data.categories
      .map((c) => '<section class="faq-cat" id="cat-' + esc(c.id) + '"><h2>' + esc(pick(c.title)) + '</h2><div class="qa-list">' + c.items.map(qaHTML).join("") + "</div></section>")
      .join("");
    bindAccordion(root);
    observeReveals();
  }

  /* ---------- FAQ-тизер на главной ---------- */
  function renderTeaser(data) {
    const root = document.getElementById("faq-teaser");
    if (!root) return;
    const items = [];
    data.categories.forEach((c) => c.items.forEach((i) => i.teaser && items.push(i)));
    root.innerHTML = items.slice(0, 4).map(qaHTML).join("");
    bindAccordion(root);
    observeReveals();
  }

  /* ---------- Гайды ---------- */
  let guideCat = "all";
  function renderGuides(data) {
    const root = document.getElementById("guides");
    const filters = document.getElementById("guide-filters");
    if (!root) return;
    const list = data.guides || [];
    const many = list.length > 5;

    if (filters) {
      if (many) {
        const cats = Array.from(new Set(list.map((g) => g.category).filter(Boolean)));
        filters.hidden = false;
        filters.innerHTML =
          ['<button type="button" class="chip' + (guideCat === "all" ? " is-active" : "") + '" data-cat="all">' + esc(t("guides.all")) + "</button>"]
            .concat(cats.map((c) => '<button type="button" class="chip' + (guideCat === c ? " is-active" : "") + '" data-cat="' + esc(c) + '">' + esc(t("cat." + c)) + "</button>"))
            .join("");
        if (!filters.dataset.bound) {
          filters.dataset.bound = "1";
          filters.addEventListener("click", (e) => {
            const b = e.target.closest("[data-cat]");
            if (!b) return;
            guideCat = b.dataset.cat;
            renderGuides(data);
          });
        }
      } else {
        filters.hidden = true;
        filters.innerHTML = "";
      }
    }

    const shown = many && guideCat !== "all" ? list.filter((g) => g.category === guideCat) : list;
    root.className = "guides " + (many ? "guides--grid" : "guides--list") + " stagger";
    if (!shown.length) { root.innerHTML = '<p class="empty">' + esc(t("guides.empty")) + "</p>"; return; }

    root.innerHTML = shown
      .map((g) => {
        const media = g.youtubeId
          ? '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(g.youtubeId) + '" title="' + esc(pick(g.title)) + '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'
          : '<div class="guide__soon">' + icon("play") + "<span>" + esc(t("guides.soon")) + "</span></div>";
        return (
          '<article class="guide reveal"><div class="guide__media">' + media + "</div><div><h3>" + esc(pick(g.title)) + "</h3><p>" + esc(pick(g.desc)) + "</p></div></article>"
        );
      })
      .join("");
    observeReveals();
  }

  /* ---------- Загрузка страниц ---------- */
  let faqData = null, guidesData = null;

  function renderDynamic() {
    if (faqData) { PAGE === "faq" ? renderFaq(faqData) : renderTeaser(faqData); }
    if (guidesData) renderGuides(guidesData);
  }

  function initData() {
    if (PAGE === "home" || PAGE === "faq") {
      const target = document.getElementById(PAGE === "faq" ? "faq" : "faq-teaser");
      load("data/faq.json").then((d) => { faqData = d; renderDynamic(); if (PAGE === "faq") openFromHash(); }).catch(() => failed(target));
    }
    if (PAGE === "guides") {
      load("data/guides.json").then((d) => { guidesData = d; renderDynamic(); }).catch(() => failed(document.getElementById("guides")));
    }
  }

  /* ---------- Видео-фон: если файла нет, показываем градиент ---------- */
  function initVideo() {
    document.querySelectorAll(".hero__video").forEach((v) => {
      const src = v.querySelector("source");
      if (src) src.addEventListener("error", () => (v.style.display = "none"));
      v.addEventListener("error", () => (v.style.display = "none"));
      const p = v.play && v.play();
      if (p && p.catch) p.catch(() => {});
    });
  }

  /* ---------- Старт ---------- */
  function init() {
    applyStatic();
    initHeader();
    initDownload();
    initVideo();
    initData();
    observeReveals();
    window.addEventListener("hashchange", () => PAGE === "faq" && openFromHash());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
