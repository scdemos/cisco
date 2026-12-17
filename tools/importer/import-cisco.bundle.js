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
    if (/^\/(forms|fragments)\//.test(raw)) return `https://main--cisco--scdemos.aem.page${raw}`;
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

  // tools/importer/parsers/cisco-alert.js
  function parse10(element, { document }) {
    const title = element.querySelector("h2, h3, .cmp-teaser__title");
    const desc = element.querySelector(".cmp-teaser__description");
    const link = element.querySelector("a[href]");
    const frag = document.createElement("div");
    if (title) {
      const h = document.createElement("h2");
      h.textContent = title.textContent.replace(/\s+/g, " ").trim();
      frag.append(h);
    }
    const descText = desc == null ? void 0 : desc.textContent.replace(/\s+/g, " ").trim();
    if (descText) {
      const p = document.createElement("p");
      p.textContent = descText;
      frag.append(p);
    }
    if (link) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = demoHref(link.getAttribute("href"));
      a.textContent = link.textContent.replace(/\s+/g, " ").trim();
      p.append(a);
      frag.append(p);
    }
    element.replaceWith(frag);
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
    "[class*=fw-c-chat]",
    "[class*=modal-chat]",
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
    const REPEATS = [{
      text: "start your transformation journey unlock the expertise and resources to help you succeed. connect with a cisco representative or find partners to deliver your business outcomes. contact cisco work with our partners",
      path: "/fragments/start-your-transformation-journey"
    }];
    sections.forEach((sec) => {
      var _a;
      const text = sec.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      const path = (_a = REPEATS.find((r) => r.text === text)) == null ? void 0 : _a.path;
      if (!path || !payload.params) return;
      const frag = document.createElement("div");
      frag.append(...[...sec.childNodes].map((n) => n.cloneNode(true)));
      payload.params.fragments = payload.params.fragments || [];
      if (!payload.params.fragments.some((f) => f.path === path)) payload.params.fragments.push({ element: frag, path });
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = `https://main--cisco--scdemos.aem.page${path}`;
      a.textContent = a.href;
      p.append(a);
      sec.replaceChildren(p);
    });
    sections.forEach((sec, i) => {
      const styles = [];
      if (sec.dataset.xStyle) styles.push(sec.dataset.xStyle);
      else if (sec.dataset.xTone === "dark") styles.push("ink");
      if (sec.dataset.xAlign === "center" && !sec.dataset.xStyle) styles.push("center");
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

  // tools/importer/cisco-image-map.json
  var cisco_image_map_default = {
    "https://cf-images.us-east-1.prod.boltdns.net/v1/jit/1384193102001/e4f75f99-067e-487d-8b2d-030051aa14df/main/1280x720/7s253ms/match/image.jpg": "/media-da/media/cisco/image-5ec15c.jpg",
    "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1384193102001/1dc5f589-9aaf-4622-8312-db4d0e085668/83fd67fe-0e7d-4f71-b5a1-d8e5e14ba889/1280x720/match/image.jpg": "/media-da/media/cisco/image-d2def6.jpg",
    "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1384193102001/559e401f-c80d-4155-8629-f7ef52b9f0be/8ce32f33-3d22-4da7-82c5-4dbb72ed7fc5/1280x720/match/image.jpg": "/media-da/media/cisco/image-f1b63c.jpg",
    "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1384193102001/f725e669-64ca-4981-bc98-6ed5fe10900c/0ddff73f-24fe-49a2-9a6b-c7dc860d1381/1280x720/match/image.jpg": "/media-da/media/cisco/image-015ad8.jpg",
    "https://www-cloud.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/2026-Cisco-Optics.jpg": "/media-da/media/cisco/2026-cisco-optics-0a4611.jpg",
    "https://www-cloud.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/RACEWKND.jpg": "/media-da/media/cisco/racewknd-b38ee1.jpg",
    "https://www-cloud.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/ai-readiness-index.jpeg": "/media-da/media/cisco/ai-readiness-index-2559fb.jpg",
    "https://www-cloud.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/floodlight-blog.jpg": "/media-da/media/cisco/floodlight-blog-590369.jpg",
    "https://www.cisco.com/c/dam/support/support-homepage/images/1x/SHP-beta_hero_1600.png": "/media-da/media/cisco/shp-beta-hero-1600-2dbf91.avif",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Cisco_Community.png": "/media-da/media/cisco/cisco-community-6d1c3b.png",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Field_notices.png": "/media-da/media/cisco/field-notices-bfb7e0.png",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Licensing_support.png": "/media-da/media/cisco/licensing-support-a2c9c9.png",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Product_documentation.png": "/media-da/media/cisco/product-documentation-9b42f5.png",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Security_advisories.png": "/media-da/media/cisco/security-advisories-e84292.png",
    "https://www.cisco.com/c/dam/support/support-homepage/images/Software_downloads.png": "/media-da/media/cisco/software-downloads-04dfd6.png",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/buy/buy-from-marketplaces-1200x675.jpg": "/media-da/media/cisco/buy-from-marketplaces-1200x675-98c68b.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/buy/buy-online-1200x675.jpg": "/media-da/media/cisco/buy-online-1200x675-5c2bbf.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-360-program-overview.jpg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-360-program-overview-5feb39.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-ai-video.jpg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-ai-video-be29ed.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-associate.svg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-associate-e2071c.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-create-your-account.jpg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-create-your-account-15b486.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-partner-locator.jpg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-partner-locator-ea2dac.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-partner-outcomex.png": "/media-da/media/cisco/cisco-partner-home-page-unentitled-partner-outcomex-fc82aa.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/graphics/partners/new-index-images/cisco-partner-home-page-unentitled-register.svg": "/media-da/media/cisco/cisco-partner-home-page-unentitled-register-fd8e8c.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/events-calendar-default.jpg": "/media-da/media/cisco/events-calendar-default-35f5ab.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/learn-cisco-u.jpg": "/media-da/media/cisco/learn-cisco-u-2aa337.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/learn-netacad.jpg": "/media-da/media/cisco/learn-netacad-ef6088.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/resilient-infrastructure-services-ai-era.jpg": "/media-da/media/cisco/resilient-infrastructure-services-ai-era-013800.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/security-default-offer-card.jpg": "/media-da/media/cisco/security-default-offer-card-f31201.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/solutions-ai.jpg": "/media-da/media/cisco/solutions-ai-c97894.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/solutions-campus-branch.jpg": "/media-da/media/cisco/solutions-campus-branch-4c3aa0.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/solutions-smb.jpg": "/media-da/media/cisco/solutions-smb-3d9d9e.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/support-home-penn1_brandlibrary-DSC0318.jpg": "/media-da/media/cisco/support-home-penn1-brandlibrary-dsc0318-572530.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/support-licensing-hatchlibrary-security-gettyPA-Cisco-1518851638.jpg": "/media-da/media/cisco/support-licensing-hatchlibrary-security-gettypa-cisco-151885-09aed2.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/support-software-downloads-hatchlibrary-general-gettyPA-Cisco-1309760275.jpg": "/media-da/media/cisco/support-software-downloads-hatchlibrary-general-gettypa-cisc-2c771f.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/why-cisco-ai-blue.jpg": "/media-da/media/cisco/why-cisco-ai-blue-4bc7f8.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/why-cisco-purpose.jpg": "/media-da/media/cisco/why-cisco-purpose-0ae24d.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/why-cisco-success-stories.jpg": "/media-da/media/cisco/why-cisco-success-stories-0677d9.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/header/wireless-hub-nav-284x164.jpg": "/media-da/media/cisco/wireless-hub-nav-284x164-2d8a47.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/heroes/about/about-cisco-hero-desktop02400x1028.jpg": "/media-da/media/cisco/about-cisco-hero-desktop02400x1028-b18425.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/heroes/about/why-cisco-2400x1028.jpeg": "/media-da/media/cisco/why-cisco-2400x1028-e5ccb2.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/heroes/about/why-cisco-card-mosaic-1920x1080.jpg": "/media-da/media/cisco/why-cisco-card-mosaic-1920x1080-e290b9.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/heroes/products/networking/networking-portfolio-hero-desktop-3200x1312.jpg": "/media-da/media/cisco/networking-portfolio-hero-desktop-3200x1312-456c3e.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/heroes/products/trials-and-demos/trials-demos-illustration-3200x762.png": "/media-da/media/cisco/trials-demos-illustration-3200x762-15f1b8.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/about/why-cisco/why-cisco-ai-data-center.svg": "/media-da/media/cisco/why-cisco-ai-data-center-073a97.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/about/why-cisco/why-cisco-digital-resilience.svg": "/media-da/media/cisco/why-cisco-digital-resilience-a289e6.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/about/why-cisco/why-cisco-future-proofed-workplace.svg": "/media-da/media/cisco/why-cisco-future-proofed-workplace-7775d7.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/buy/icon-blue-connect-with-experts.svg": "/media-da/media/cisco/icon-blue-connect-with-experts-1b79e2.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/buy/icon-blue-partnerships.svg": "/media-da/media/cisco/icon-blue-partnerships-17ce94.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/icon-blue-partnerships.svg": "/media-da/media/cisco/icon-blue-partnerships-c95c45.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/learn/ai-ready-blueprint-webinar-470x264.png": "/media-da/media/cisco/ai-ready-blueprint-webinar-470x264-3d9c88.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/learn/learn-resources-devnet-icon-160x160.png": "/media-da/media/cisco/learn-resources-devnet-icon-160x160-6ce7c1.png",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/learn/learn-resources-newsroom-icon-160x160.png": "/media-da/media/cisco/learn-resources-newsroom-icon-160x160-d9ded3.png",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/learn/learn-resources-partner-program-icon-160x160.png": "/media-da/media/cisco/learn-resources-partner-program-icon-160x160-e3b705.png",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/marketing-icons/icon_24x7x4_blue.svg": "/media-da/media/cisco/icon-24x7x4-blue-3c01f0.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/marketing-icons/icon_connect_with_experts_blue.svg": "/media-da/media/cisco/icon-connect-with-experts-blue-eefc7a.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/marketing-icons/icon_digital_web_design-white.svg": "/media-da/media/cisco/icon-digital-web-design-white-f55795.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/icons-and-shapes/products/prodindex-trials-demos-spotlight-1316x606.jpg": "/media-da/media/cisco/prodindex-trials-demos-spotlight-1316x606-822842.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/illustrations/about/about-cisco-whycisco-1400x489.jpg": "/media-da/media/cisco/about-cisco-whycisco-1400x489-0ccc2c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/3rd-party/forrester-logo-210x35.png": "/media-da/media/cisco/forrester-logo-210x35-3ba0d3.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/3rd-party/garner-logo-210x35.png": "/media-da/media/cisco/garner-logo-210x35-5e1843.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/carnival-logo-white.svg": "/media-da/media/cisco/carnival-logo-white-7c58b3.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/fiserv-logo-white.svg": "/media-da/media/cisco/fiserv-logo-white-cc8ee6.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/fujifilm-logo-white.svg": "/media-da/media/cisco/fujifilm-logo-white-318fef.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/live-oak-bank-logo-white.svg": "/media-da/media/cisco/live-oak-bank-logo-white-6af8d0.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/mclaren-logo-white.svg": "/media-da/media/cisco/mclaren-logo-white-84d10d.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/nestle-logo-white.svg": "/media-da/media/cisco/nestle-logo-white-8dc8d5.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/stc-logo-white.svg": "/media-da/media/cisco/stc-logo-white-128b1b.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/swisscom-logo-white.svg": "/media-da/media/cisco/swisscom-logo-white-b540a6.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/united-airlines-logo-white.svg": "/media-da/media/cisco/united-airlines-logo-white-614c16.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/logos/homepage/workday-logo-white.svg": "/media-da/media/cisco/workday-logo-white-cfb7cb.svg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/open-graph/trials-demos-illustration-1200x630.png": "/media-da/media/cisco/trials-demos-illustration-1200x630-48e2d7.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/about/legal/BrandLibrary-Security-GettyPA-Cisco-2167894290-800x450.jpg": "/media-da/media/cisco/brandlibrary-security-gettypa-cisco-2167894290-800x450-4ada9c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/agentic-ops-1600x900.jpg": "/media-da/media/cisco/agentic-ops-1600x900-ff8aa1.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/ai-infrastructure-ai-networking-1600x900.jpg": "/media-da/media/cisco/ai-infrastructure-ai-networking-1600x900-95d6a0.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/cisco-iq-1600x900.jpg": "/media-da/media/cisco/cisco-iq-1600x900-cd78f0.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/cloud-control-1600x900.jpg": "/media-da/media/cisco/cloud-control-1600x900-75d957.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/customer-story-mclaren-1200x675.jpg": "/media-da/media/cisco/customer-story-mclaren-1200x675-cd8bcb.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/customer-story-nestle-1200x675.jpg": "/media-da/media/cisco/customer-story-nestle-1200x675-192561.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/customer-story-tripadvisor-1200x675.jpg": "/media-da/media/cisco/customer-story-tripadvisor-1200x675-1e92e6.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/hybrid-mesh-firewall-1600x900.jpg": "/media-da/media/cisco/hybrid-mesh-firewall-1600x900-e6cf7a.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/outcome-ai-ready-data-centers-800x450.jpg": "/media-da/media/cisco/outcome-ai-ready-data-centers-800x450-700a92.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/outcome-digital-resilience-800x450.jpg": "/media-da/media/cisco/outcome-digital-resilience-800x450-af16eb.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/outcome-future-proofed-workplace-800x450.jpg": "/media-da/media/cisco/outcome-future-proofed-workplace-800x450-15b976.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/silicon-one-1600x900.jpg": "/media-da/media/cisco/silicon-one-1600x900-dcd947.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/smart-switches-1600x900.jpg": "/media-da/media/cisco/smart-switches-1600x900-18622c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/homepage/2026/unified-edge-1600x900.jpg": "/media-da/media/cisco/unified-edge-1600x900-387bec.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/learn/index/certifications-800x450.jpg": "/media-da/media/cisco/certifications-800x450-961bfa.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/learn/index/learn-with-cisco-800x450.jpg": "/media-da/media/cisco/learn-with-cisco-800x450-dd4edb.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/learn/index/webinars-800x450.jpg": "/media-da/media/cisco/webinars-800x450-fd8140.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/about/about-cisco-calling-all-talents-1232x693.jpg": "/media-da/media/cisco/about-cisco-calling-all-talents-1232x693-92ed1d.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/about/about-cisco-legacy-of-innovation-1232x693.jpg": "/media-da/media/cisco/about-cisco-legacy-of-innovation-1232x693-706c0e.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/about/about-cisco-poweredbypurpose-ms-1200x449.jpg": "/media-da/media/cisco/about-cisco-poweredbypurpose-ms-1200x449-b3a08c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/learn/learn-home-events-750x422.png": "/media-da/media/cisco/learn-home-events-750x422-763e2b.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/pqc-switching-5050-800x450.png": "/media-da/media/cisco/pqc-switching-5050-800x450-e00fc3.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/lifestyle-photography/secure_campus_webinar_5050.png": "/media-da/media/cisco/secure-campus-webinar-5050-629984.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/ai-defense-800x450.jpg": "/media-da/media/cisco/ai-defense-800x450-4e6ad7.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cisco-identity-services-engine-ise-800x450.jpg": "/media-da/media/cisco/cisco-identity-services-engine-ise-800x450-8ceb70.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cisco-services-800x450.jpg": "/media-da/media/cisco/cisco-services-800x450-822c56.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cisco-solutions-800x450.jpg": "/media-da/media/cisco/cisco-solutions-800x450-f41348.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cisco-support-800x450.jpg": "/media-da/media/cisco/cisco-support-800x450-32a60d.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cisco-thousandeyes-800x450.jpg": "/media-da/media/cisco/cisco-thousandeyes-800x450-22766f.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cloud-application-security-800x450.jpg": "/media-da/media/cisco/cloud-application-security-800x450-1b588f.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/cloud-control-800x450.jpg": "/media-da/media/cisco/cloud-control-800x450-7dc5a2.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/converged-infrastructure-800x450.jpg": "/media-da/media/cisco/converged-infrastructure-800x450-5e3550.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/customer-experience-800x450.jpg": "/media-da/media/cisco/customer-experience-800x450-cd390c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/devices-800x450.jpg": "/media-da/media/cisco/devices-800x450-74b21b.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/duo-800x450.jpg": "/media-da/media/cisco/duo-800x450-f157bb.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/fabric-adapters-800x450.jpg": "/media-da/media/cisco/fabric-adapters-800x450-71604b.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/firewall-800x450.jpg": "/media-da/media/cisco/firewall-800x450-c78de9.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/hybrid-cloud-operations-800x450.jpg": "/media-da/media/cisco/hybrid-cloud-operations-800x450-78eac4.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/hyperconverged-infrastructure-800x450.jpg": "/media-da/media/cisco/hyperconverged-infrastructure-800x450-13e316.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/hypershield-800x450.jpg": "/media-da/media/cisco/hypershield-800x450-58874c.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/industrial-iot-networking-800x450.jpg": "/media-da/media/cisco/industrial-iot-networking-800x450-6ba813.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/networking-software-800x450.jpg": "/media-da/media/cisco/networking-software-800x450-d534aa.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/routers-800x450.jpg": "/media-da/media/cisco/routers-800x450-624da4.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/secure-access-800x450.jpg": "/media-da/media/cisco/secure-access-800x450-724084.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/silicon-one-800x450.jpg": "/media-da/media/cisco/silicon-one-800x450-0fefee.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/splunk-agent-observability-800x450.jpg": "/media-da/media/cisco/splunk-agent-observability-800x450-08aea1.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/splunk-enterprise-security-800x450.jpg": "/media-da/media/cisco/splunk-enterprise-security-800x450-afe49e.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/splunk-it-service-intelligence-800x450.jpg": "/media-da/media/cisco/splunk-it-service-intelligence-800x450-66f026.jpg",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/splunk-observability-cloud-800x450.jpg": "/media-da/media/cisco/splunk-observability-cloud-800x450-c9c097.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/switches-800x450.jpg": "/media-da/media/cisco/switches-800x450-879092.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/talos-800x450.jpg": "/media-da/media/cisco/talos-800x450-0064f8.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/trials-demos-ui-screens-800x450.png": "/media-da/media/cisco/trials-demos-ui-screens-800x450-2ddcce.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/ucs-servers-800x450.jpg": "/media-da/media/cisco/ucs-servers-800x450-87f9be.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/unified-edge-800x450.jpg": "/media-da/media/cisco/unified-edge-800x450-6d11fd.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/webex-suite-800x450.jpg": "/media-da/media/cisco/webex-suite-800x450-9c47b1.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/wireless-access-points-800x450.jpg": "/media-da/media/cisco/wireless-access-points-800x450-874eca.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/products/index/zero-trust-agentic-ai-800x450.jpg": "/media-da/media/cisco/zero-trust-agentic-ai-800x450-d9589e.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/images/photography/solutions/products-800x450.jpg": "/media-da/media/cisco/products-800x450-77a65d.webp",
    "https://www.cisco.com/content/dam/cisco-cdc/site/us/en/images/networking/categorynetworking-carousel-931x450.jpg": "/media-da/media/cisco/categorynetworking-carousel-931x450-ec57f0.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/us/en/images/networking/categorynetworkingswitches-overview-500x281.jpg": "/media-da/media/cisco/categorynetworkingswitches-overview-500x281-1bd1e2.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/us/en/images/networking/networking-switches-og-image-1200x630.jpg": "/media-da/media/cisco/networking-switches-og-image-1200x630-3c9132.avif",
    "https://www.cisco.com/content/dam/cisco-cdc/site/us/en/images/networking/networkingswitches-vertical-9300X-775x249.png": "/media-da/media/cisco/networkingswitches-vertical-9300x-775x249-091535.webp",
    "https://www.cisco.com/web/fw/i/logo-open-graph.gif": "/media-da/media/cisco/logo-open-graph-264138.webp",
    "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1384193102001/1ee2fa87-8f7c-4411-9eee-ea365684bef3/10dd75c5-013d-4dc1-94bd-b7fa47fdad69/1280x720/match/image.jpg": "/media-da/media/cisco/image-e8e2c7.jpg",
    "https://cf-images.us-east-1.prod.boltdns.net/v1/static/1384193102001/54f528eb-b949-4931-a81e-bee51e82787e/8c5a38c2-a727-4ebe-906c-29d1e3c545ad/1280x720/match/image.jpg": "/media-da/media/cisco/image-1ec3d9.jpg"
  };

  // tools/importer/import-cisco.js
  var PAGE_TEMPLATE = {
    name: "cisco",
    blocks: [
      { name: "cisco-alert", instances: [".cds-c-alerts"] },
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
    "cisco-stats": parse9,
    "cisco-alert": parse10
  };
  var transformers = [transform, transform2];
  var SITE_METADATA = [
    ["nav-layout", "stacked"],
    ["footer-layout", "legal"],
    ["footer-style", "light, inline"],
    ["color-scheme", "light"],
    ["social-share", "off"],
    ["peek", "off"]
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
        if (sec.querySelector(".cds-c-alerts")) wrap.dataset.xStyle = "alert";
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
      params.fragments = [];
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
      main.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
        if (!h.textContent.trim()) h.remove();
      });
      let last = 0;
      main.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
        const level = Number(h.tagName[1]);
        const want = Math.min(level, last + 1);
        if (want !== level) {
          const n = document.createElement(`h${want}`);
          [...h.attributes].forEach((at) => n.setAttribute(at.name, at.value));
          n.append(...h.childNodes);
          h.replaceWith(n);
        }
        last = want;
      });
      main.append(meta);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      main.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        let abs = src;
        try {
          abs = new URL(src, "https://www.cisco.com/").href;
        } catch (e) {
        }
        let mapped = cisco_image_map_default[src] || cisco_image_map_default[abs];
        if (!mapped) {
          const path2 = abs.replace(/^https?:\/\/[^/]+/, "");
          const key = Object.keys(cisco_image_map_default).find((k) => /cisco\.com\//.test(k) && k.replace(/^https?:\/\/[^/]+/, "") === path2);
          if (key) mapped = cisco_image_map_default[key];
        }
        if (mapped) img.setAttribute("src", mapped);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      params.fragments.forEach(({ element }) => element.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        if (cisco_image_map_default[src]) img.setAttribute("src", cisco_image_map_default[src]);
      }));
      return [
        { element: main, path, report: { title: document.title, template: "cisco", blocks: pageBlocks.map((b) => b.name) } },
        ...params.fragments
      ];
    }
  };
  return __toCommonJS(import_cisco_exports);
})();
