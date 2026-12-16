/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __pow = Math.pow;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // tools/importer/import-cisco.js
  var import_cisco_exports = {};
  __export(import_cisco_exports, {
    default: () => import_cisco_default
  });

  // tools/importer/parsers/cisco-shared.js
  var SCOPE = [
    "/",
    "/site/us/en/products/index.html",
    "/site/us/en/solutions/index.html",
    "/c/en/us/support/index.html",
    "/site/us/en/learn/index.html",
    "/site/us/en/about/why-cisco/index.html",
    "/site/us/en/buy/index.html",
    "/site/us/en/partners/index.html",
    "/site/us/en/products/trials-demos.html",
    "/site/us/en/about/contact-cisco/index.html",
    "/site/us/en/about/index.html",
    "/site/us/en/products/networking/switches/index.html",
    "/site/us/en/about/legal/privacy.html"
  ];
  function demoHref(raw) {
    if (!raw || raw.startsWith("#") || /^(mailto|tel|javascript):/i.test(raw)) return raw;
    let url;
    try {
      url = new URL(raw, "https://www.cisco.com/");
    } catch (e) {
      return raw;
    }
    if (!/(^|\.)cisco\.com$/.test(url.hostname) || url.hostname !== "www.cisco.com") return url.href;
    const path = url.pathname;
    if (SCOPE.includes(path)) {
      return `https://main--cisco--scdemos.aem.page${path.replace(/index\.html$/, "").replace(/\.html$/, "")}${url.hash}`;
    }
    return `https://www.cisco.com${path}${url.search}${url.hash}`;
  }
  function imgSrc(img) {
    const src = img.getAttribute("src") || img.getAttribute("data-src") || "";
    if (!src || src.startsWith("data:") || src.startsWith("blob:")) return "";
    try {
      return new URL(src, "https://www.cisco.com/").href;
    } catch (e) {
      return "";
    }
  }
  function picture(document, img) {
    if (!img) return "";
    const src = imgSrc(img);
    if (!src) return "";
    const el = document.createElement("img");
    el.src = src;
    el.alt = img.getAttribute("alt") || "";
    return el;
  }
  function cta(document, a) {
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = demoHref(a.getAttribute("href"));
    link.textContent = a.textContent.replace(/\s+/g, " ").trim();
    const cls = a.className || "";
    if (/--primary|muse-button--primary/.test(cls)) {
      const s = document.createElement("strong");
      s.append(link);
      p.append(s);
    } else if (/--secondary|--tertiary|muse-button--secondary/.test(cls)) {
      const e = document.createElement("em");
      e.append(link);
      p.append(e);
    } else p.append(link);
    return p;
  }
  function textContent(document, root, { skip = [] } = {}) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, a.cds-c-cta, a[class*=muse-button], .muse-card__pretitle").forEach((el) => {
      if (skip.some((s) => el.closest(s))) return;
      if ([...seen].some((s) => s.contains(el))) return;
      if (el.closest("nav[role=tablist], [role=tablist], button")) return;
      const text = el.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      if (el.tagName === "A") {
        out.push(cta(document, el));
        seen.add(el);
        return;
      }
      if (/^(P|H\d)$/.test(el.tagName) && el.querySelector("a.cds-c-cta, a[class*=muse-button]")) return;
      const clone = el.cloneNode(true);
      clone.querySelectorAll("a").forEach((a) => a.setAttribute("href", demoHref(a.getAttribute("href"))));
      clone.querySelectorAll("img, picture, svg, button").forEach((n) => n.remove());
      if (el.classList.contains("muse-card__pretitle")) {
        const p = document.createElement("p");
        p.textContent = text;
        out.push(p);
      } else out.push(clone);
      seen.add(el);
    });
    return out;
  }

  // tools/importer/parsers/cisco-hero.js
  function parse(element, { document }) {
    const img = element.querySelector(".vjs-poster img, picture img, img");
    const pic = picture(document, img);
    const body = textContent(document, element);
    if (!body.length) return;
    const banner = element.matches(".cds-c-text-overlay, [class*=text-overlay]") || element.dataset.xTone === "dark";
    const cells = [];
    if (pic) cells.push([pic]);
    cells.push([body]);
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: banner ? "Hero (banner)" : "Hero", cells }));
  }

  // tools/importer/parsers/cisco-carousel.js
  function parse2(element, { document }) {
    const slides = [...element.querySelectorAll(".cds-c-media-carousel__card, .cmp-carousel__item, [class*=carousel__slide]")];
    if (!slides.length) return;
    const title = element.querySelector(".cds-c-media-carousel__title, .cds-c-media-carousel__header h2");
    const rows = slides.map((s) => [picture(document, s.querySelector("img")) || "", textContent(document, s)]);
    const frag = document.createElement("div");
    if (title) {
      const h = document.createElement("h2");
      h.textContent = title.textContent.trim();
      frag.append(h);
    }
    frag.append(WebImporter.Blocks.createBlock(document, { name: "Carousel (stories)", cells: rows }));
    element.replaceWith(frag);
  }

  // tools/importer/parsers/cisco-accordion.js
  function parse3(element, { document }) {
    const items = [...element.querySelectorAll("cds-features-accordion-item, .cmp-accordion__item")];
    if (!items.length) return;
    const heading = element.querySelector(".cds-c-features-accordion__title h2, :scope > h2");
    const before = heading ? heading.cloneNode(true) : null;
    let media = false;
    const rows = items.map((item) => {
      var _a;
      const titleEl = item.querySelector(".cmp-accordion__header, [class*=accordion-item__title]");
      const title = ((_a = titleEl || item.querySelector("h3, h4")) == null ? void 0 : _a.textContent.replace(/\s+/g, " ").trim()) || "";
      const panel = item.querySelector(".cmp-accordion__panel, [class*=__description-wrapper], [role=region]") || item;
      const body = textContent(document, panel, { skip: [".cmp-accordion__header", "[class*=accordion-item__title]"] }).filter((n) => n.textContent.trim() !== title);
      const pic = picture(document, item.querySelector("img"));
      if (pic) {
        media = true;
        body.push(pic);
      }
      return [title, body.length ? body : ""];
    });
    const after = [...element.querySelectorAll("a.cds-c-cta")].filter((a) => !items.some((i) => i.contains(a)));
    const block = WebImporter.Blocks.createBlock(document, { name: media ? "Accordion (media)" : "Accordion", cells: rows });
    const frag = document.createElement("div");
    if (before) frag.append(before);
    frag.append(block);
    after.forEach((a) => {
      const p = document.createElement("p");
      const s = document.createElement("strong");
      const l = a.cloneNode(true);
      l.className = "";
      l.textContent = a.textContent.trim();
      s.append(l);
      p.append(s);
      frag.append(p);
    });
    element.replaceWith(frag);
  }

  // tools/importer/parsers/cisco-columns.js
  function parse4(element, { document }) {
    const img = element.querySelector("img");
    const body = textContent(document, element);
    if (!body.length) return;
    const pic = picture(document, img);
    const imgFirst = img && element.innerHTML.indexOf("<img") < element.innerHTML.search(/<h[1-6]/);
    const row = pic ? imgFirst ? [pic, body] : [body, pic] : [body];
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: pic ? "Columns (media)" : "Columns", cells: [row] }));
  }

  // tools/importer/parsers/cisco-form.js
  function parse5(element, { document, url }) {
    var _a;
    const name = ((_a = new URL(url).pathname.split("/").filter(Boolean).filter((s) => !/^index/.test(s)).pop()) == null ? void 0 : _a.replace(/\.html$/, "")) || "contact";
    const link = document.createElement("a");
    link.href = `/forms/${name}.json`;
    link.textContent = `/forms/${name}.json`;
    const endpoint = document.createElement("a");
    endpoint.href = "https://demo.bbird.live/contact-us/";
    endpoint.textContent = "https://demo.bbird.live/contact-us/";
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: "Form", cells: [[link], [endpoint]] }));
  }

  // tools/importer/parsers/cisco-cards.js
  function parse6(element, { document }) {
    const cards = [...element.querySelectorAll(".muse-card")].filter((c) => !c.parentElement.closest(".muse-card"));
    if (!cards.length) return;
    const rows = cards.map((card) => {
      const img = card.querySelector(".muse-card__image img, img");
      const body = textContent(document, card);
      const pic = picture(document, img);
      return [pic || "", body.length ? body : ""];
    });
    const logos = rows.every(([, body]) => !body) && rows.every(([pic]) => pic);
    const srcs = cards.map((c) => {
      var _a;
      return ((_a = c.querySelector("img")) == null ? void 0 : _a.getAttribute("src")) || "";
    });
    const icons = !logos && srcs.every((src) => src && (/\.svg(\?|$)/.test(src) || /icons?-and-shapes|\/icons?\//.test(src)));
    const name = logos ? "Cards (logos)" : icons ? "Cards (icons)" : "Cards";
    const cells = rows.map(([pic, body]) => logos ? [pic] : [pic, body]);
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name, cells }));
  }

  // tools/importer/parsers/cisco-logos.js
  function parse7(element, { document }) {
    const imgs = [...element.querySelectorAll("img")];
    if (!imgs.length) return;
    const cells = imgs.map((img) => [picture(document, img)]).filter(([p]) => p);
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: "Cards (logos)", cells }));
  }

  // tools/importer/parsers/cisco-tiles.js
  function parse8(element, { document }) {
    const links = [...element.querySelectorAll("a")].filter((a) => a.textContent.trim());
    if (!links.length) return;
    const cells = links.map((a) => {
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = demoHref(a.getAttribute("href"));
      link.textContent = a.textContent.replace(/\s+/g, " ").trim();
      p.append(link);
      return [p];
    });
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: "Cards (text)", cells }));
  }

  // tools/importer/parsers/cisco-stats.js
  function parse9(element, { document }) {
    const items = [...element.querySelectorAll(".cmp-text")].filter((t) => t.querySelector("[class*=muse-headline-display]"));
    if (items.length < 2) return;
    const cells = items.map((t) => {
      const fig = t.querySelector("[class*=muse-headline-display]");
      const number = fig.textContent.replace(/\s+/g, " ").trim();
      const label = t.textContent.replace(/\s+/g, " ").trim().replace(number, "").trim();
      return [number, label];
    });
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: "Stats", cells }));
  }

  // tools/importer/transformers/cisco-cleanup.js
  var REMOVE = [
    "script",
    "style",
    "noscript",
    "iframe",
    "link",
    "meta",
    "[data-x-chrome]",
    ".cmp-experiencefragment--header",
    ".cmp-experiencefragment--footer",
    "#onetrust-consent-sdk",
    "[id*=onetrust]",
    "[class*=cookie]",
    "[class*=chatbot]",
    "[class*=chat-launcher]",
    ".backtotop",
    ".cds-c-secondarynav",
    ".cds-c-jumplinks__wrapper",
    ".lightboxdialog",
    "[class*=lightbox]",
    ".vjs-control-bar",
    ".vjs-loading-spinner",
    ".vjs-text-track-display",
    ".vjs-title-bar",
    ".vjs-big-play-button",
    ".cds-c-brightcove__button",
    ".cds-c-container-box__image-wrapper",
    ".cds-c-alerts",
    ".cds-c-media-carousel__pagination",
    "[data-x-hidden]",
    "svg",
    "video",
    'a[href^="#fw-c-"]',
    ".cmp-breadcrumb",
    ".breadcrumb",
    "[class*=brightcove__trt]",
    ".cds-c-brightcove__play"
  ];
  function transform(hookName, element, payload) {
    const { document } = payload;
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, REMOVE);
      element.querySelectorAll("cds-brightcove, .cds-c-brightcove").forEach((v) => {
        const poster = v.querySelector(".vjs-poster img, img");
        if (poster && imgSrc(poster)) {
          const img = document.createElement("img");
          img.src = imgSrc(poster);
          img.alt = poster.alt || "";
          v.replaceWith(img);
        } else v.remove();
      });
      element.querySelectorAll("button").forEach((b) => {
        if (!b.closest("[role=tablist]")) b.remove();
      });
    }
    if (hookName === "afterTransform") {
      element.querySelectorAll("a.cds-c-cta, a[class*=muse-button]").forEach((a) => {
        if (a.closest("table")) return;
        const p = cta(document, a);
        const host = a.closest("p, span.cds-c-cta__wrapper") || a;
        host.replaceWith(p);
      });
      element.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", demoHref(a.getAttribute("href"))));
      element.querySelectorAll("p, span, li, ul, ol").forEach((n) => {
        if (!n.textContent.trim() && !n.querySelector("img, picture")) n.remove();
      });
      element.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        let host = "";
        try {
          host = new URL(src, "https://www.cisco.com/").hostname;
        } catch (e) {
        }
        const own = /(^|\.)cisco\.com$|boltdns\.net$/.test(host);
        if (!own || /\/textures\/|\/backgrounds\//.test(src)) (img.closest("p") || img).remove();
      });
    }
  }

  // tools/importer/transformers/cisco-sections.js
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    const { document } = payload;
    const meta = (styles, extra = []) => {
      const rows = [];
      if (styles.length) rows.push(["Style", styles.join(", ")]);
      extra.forEach((r) => rows.push(r));
      return rows.length ? WebImporter.Blocks.createBlock(document, { name: "Section Metadata", cells: rows }) : null;
    };
    const sections = [...element.querySelectorAll("[data-x-section]")].filter((sec) => {
      if (sec.textContent.trim() || sec.querySelector("img, table")) return true;
      sec.remove();
      return false;
    });
    sections.forEach((sec, i) => {
      const styles = [];
      if (sec.dataset.xTone === "dark") styles.push("ink");
      if (sec.dataset.xAlign === "center") styles.push("center");
      const tabs = [...sec.querySelectorAll("[data-x-tab]")];
      const m = meta(styles);
      if (tabs.length) {
        const marker = tabs[0];
        const tail = [];
        tabs.forEach((panel) => {
          const hr = document.createElement("hr");
          const tm = meta(styles, [["Tab Id", panel.dataset.xTab], ["Tab title", panel.dataset.xTabTitle]]);
          tail.push(hr, ...panel.childNodes, tm);
          panel.remove();
        });
        if (m) sec.append(m);
        sec.after(...tail);
      } else if (m) sec.append(m);
      if (i > 0) sec.before(document.createElement("hr"));
    });
  }

  // tools/importer/import-cisco.js
  var PAGE_TEMPLATE = {
    name: "cisco",
    blocks: [
      { name: "cisco-hero", instances: [".cds-c-text-overlay", ".cds-c-hero"] },
      { name: "cisco-carousel", instances: [".cds-c-media-carousel"] },
      { name: "cisco-accordion", instances: ["cds-features-accordion", ".cmp-accordion:not([data-x-tabbed])"] },
      { name: "cisco-columns", instances: ["cds-styles.media-split"] },
      { name: "cisco-form", instances: [".cds-c-eloqua-form__wrapper"] },
      { name: "cisco-cards", instances: [".muse-card-group", ":not(.muse-card-group):has(> .muse-card__wrapper + .muse-card__wrapper)"] },
      { name: "cisco-logos", instances: [".cds-c-image-list"] },
      { name: "cisco-tiles", instances: [".muse-tile-group"] },
      { name: "cisco-stats", instances: [".muse-l-grid:has(> .text [class*=muse-headline-display])"] }
    ]
  };
  var parsers = {
    "cisco-hero": parse,
    "cisco-carousel": parse2,
    "cisco-accordion": parse3,
    "cisco-columns": parse4,
    "cisco-form": parse5,
    "cisco-cards": parse6,
    "cisco-logos": parse7,
    "cisco-tiles": parse8,
    "cisco-stats": parse9
  };
  var transformers = [transform, transform2];
  var SITE_METADATA = [
    ["nav-layout", "stacked"],
    ["footer-layout", "legal"],
    ["footer-style", "light, inline"],
    ["color-scheme", "light"],
    ["social-share", "off"]
  ];
  function executeTransformers(hookName, element, payload) {
    transformers.forEach((fn) => {
      try {
        fn(hookName, element, payload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template) {
    const pageBlocks = [];
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (element.closest("[data-x-chrome]")) return;
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    }));
    return pageBlocks;
  }
  function onLoad(_0) {
    return __async(this, arguments, function* ({ document }) {
      const win = document.defaultView;
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        win.scrollTo(0, y);
        yield new Promise((r) => setTimeout(r, 120));
      }
      win.scrollTo(0, 0);
      yield new Promise((r) => setTimeout(r, 800));
      const visible = (el2) => {
        const r = el2.getBoundingClientRect();
        return r.height > 4 && win.getComputedStyle(el2).display !== "none";
      };
      document.querySelectorAll(".cmp-experiencefragment--header, .cmp-experiencefragment--footer").forEach((x) => {
        (x.closest(".experiencefragment") || x).dataset.xChrome = "";
      });
      const isChrome = (el2) => el2.matches("[data-x-chrome], header, footer, script, style, noscript") || el2.querySelector("[data-x-chrome]") && !el2.querySelector("h1");
      let root = document.querySelector("main") || document.body;
      let el = document.querySelector("h1") || document.querySelector("h2");
      while (el && el !== document.body) {
        const p = el.parentElement;
        const kids = [...p.children].filter((c) => visible(c) && !isChrome(c) && c.textContent.trim().length > 20);
        if (kids.length >= 3) {
          root = p;
          break;
        }
        el = p;
      }
      document.querySelectorAll("cds-brightcove, .cds-c-brightcove").forEach((v) => {
        const poster = v.querySelector(".vjs-poster img, img");
        const src = poster == null ? void 0 : poster.getAttribute("src");
        if (src && !src.startsWith("blob:")) {
          const img = document.createElement("img");
          img.src = src;
          img.alt = poster.getAttribute("alt") || "";
          v.replaceWith(img);
        }
      });
      root.querySelectorAll("[class*=cds-c-containertabs]").forEach((ct) => {
        if (!ct.matches("[class*=cds-c-containertabs]:not([class*=__])")) return;
        [...ct.querySelectorAll("[class*=containertabs__accordion-container], [class*=containertabs__tabs], .cmp-tabs")].filter((v) => win.getComputedStyle(v).display === "none").forEach((v) => v.remove());
      });
      root.querySelectorAll(".cmp-accordion").forEach((acc, ai) => {
        if (acc.closest("[data-x-chrome]")) return;
        const items = [...acc.querySelectorAll(":scope > .cmp-accordion__item, :scope > * > .cmp-accordion__item")];
        const rich = items.some((it) => it.querySelector(".cmp-accordion__panel .muse-card, .cmp-accordion__panel .cmp-teaser, .cmp-accordion__panel img"));
        items.forEach((it) => {
          var _a;
          const header = it.querySelector(".cmp-accordion__header");
          const title = ((_a = it.querySelector(".cmp-accordion__title") || header) == null ? void 0 : _a.textContent.replace(/\s+/g, " ").trim()) || "";
          if (rich) {
            const panel = it.querySelector(".cmp-accordion__panel");
            if (panel) {
              panel.dataset.xTab = `a${ai}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
              panel.dataset.xTabTitle = title;
            }
            header == null ? void 0 : header.remove();
          } else if (header) {
            const h = document.createElement("h3");
            h.className = "cmp-accordion__header";
            h.textContent = title;
            header.replaceWith(h);
          }
        });
        if (rich) acc.dataset.xTabbed = "";
      });
      const keep = "[role=tabpanel], [class*=accordion], [class*=carousel], [class*=tabs]";
      root.querySelectorAll("*").forEach((n) => {
        if (n.closest(keep) || n.querySelector(keep)) return;
        const cs = win.getComputedStyle(n);
        if (cs.display === "none") n.dataset.xHidden = "";
      });
      const lum = (rgb) => {
        const m = (rgb || "").match(/\d+(\.\d+)?/g);
        if (!m) return 1;
        const [r, g, b] = m.map(Number).map((v) => v / 255).map((v) => v <= 0.03928 ? v / 12.92 : __pow((v + 0.055) / 1.055, 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      let prevTone = "";
      [...root.children].filter((c) => visible(c) && !isChrome(c)).forEach((sec, i) => {
        const wrap = document.createElement("div");
        wrap.dataset.xSection = String(i);
        const textEl = [...sec.querySelectorAll("h1, h2, h3, p, a")].find((e) => visible(e) && e.textContent.trim());
        if (textEl) {
          const cs = win.getComputedStyle(textEl);
          if (lum(cs.color) > 0.5) wrap.dataset.xTone = "dark";
          const heading = [...sec.querySelectorAll("h1, h2, h3, p")].find((e) => visible(e) && e.textContent.trim());
          if (heading && win.getComputedStyle(heading).textAlign === "center") wrap.dataset.xAlign = "center";
        } else if (prevTone) wrap.dataset.xTone = prevTone;
        prevTone = wrap.dataset.xTone || "";
        sec.before(wrap);
        wrap.append(sec);
      });
      root.querySelectorAll("[role=tablist]").forEach((list, li) => {
        if (list.closest("[data-x-chrome], [class*=carousel]")) return;
        const tabs = [...list.querySelectorAll("[role=tab]")];
        const scope = list.closest(".cmp-tabs") || list.closest("[class*=tabs]:not([role=tablist])") || list.parentElement;
        const panels = [...scope.querySelectorAll("[role=tabpanel]")];
        if (!tabs.length || tabs.length !== panels.length) return;
        tabs.forEach((t, i) => {
          const title = t.textContent.replace(/\s+/g, " ").trim();
          panels[i].dataset.xTab = `t${li}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
          panels[i].dataset.xTabTitle = title;
          panels[i].removeAttribute("hidden");
        });
        list.remove();
      });
    });
  }
  function metadataBlock(document) {
    const get = (sel) => {
      var _a;
      return ((_a = document.querySelector(sel)) == null ? void 0 : _a.getAttribute("content")) || "";
    };
    const rows = [["Title", document.title.trim()]];
    const desc = get('meta[name="description"]');
    if (desc) rows.push(["Description", desc]);
    const image = get('meta[property="og:image"]');
    if (image) {
      const img = document.createElement("img");
      img.src = new URL(image, "https://www.cisco.com/").href;
      rows.push(["Image", img]);
    }
    SITE_METADATA.forEach((r) => rows.push(r));
    return WebImporter.Blocks.createBlock(document, { name: "Metadata", cells: rows });
  }
  var import_cisco_default = {
    onLoad,
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      const meta = metadataBlock(document);
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        try {
          parsers[block.name](block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name}:`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.append(meta);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{ element: main, path, report: { title: document.title, template: "cisco", blocks: pageBlocks.map((b) => b.name) } }];
    }
  };
  return __toCommonJS(import_cisco_exports);
})();
