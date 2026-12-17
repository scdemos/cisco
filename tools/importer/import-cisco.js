/* eslint-disable */
/* global WebImporter */

import heroParser from './parsers/cisco-hero.js';
import carouselParser from './parsers/cisco-carousel.js';
import accordionParser from './parsers/cisco-accordion.js';
import columnsParser from './parsers/cisco-columns.js';
import formParser from './parsers/cisco-form.js';
import cardsParser from './parsers/cisco-cards.js';
import logosParser from './parsers/cisco-logos.js';
import tilesParser from './parsers/cisco-tiles.js';
import statsParser from './parsers/cisco-stats.js';
import alertParser from './parsers/cisco-alert.js';
import cleanupTransformer from './transformers/cisco-cleanup.js';
import sectionsTransformer from './transformers/cisco-sections.js';
import IMAGE_MAP from './cisco-image-map.json';

const PAGE_TEMPLATE = {
  name: 'cisco',
  blocks: [
    { name: 'cisco-alert', instances: ['.cds-c-alerts'] },
    { name: 'cisco-hero', instances: ['.cds-c-text-overlay', '.cds-c-hero'] },
    { name: 'cisco-carousel', instances: ['.cds-c-media-carousel'] },
    { name: 'cisco-accordion', instances: ['cds-features-accordion', '.cmp-accordion:not([data-x-tabbed])'] },
    { name: 'cisco-columns', instances: ['cds-styles.media-split'] },
    { name: 'cisco-form', instances: ['.cds-c-eloqua-form__wrapper'] },
    { name: 'cisco-cards', instances: ['.muse-card-group', ':not(.muse-card-group):has(> .muse-card__wrapper + .muse-card__wrapper)'] },
    { name: 'cisco-logos', instances: ['.cds-c-image-list'] },
    { name: 'cisco-tiles', instances: ['.muse-tile-group'] },
    { name: 'cisco-stats', instances: ['.muse-l-grid:has(> .text [class*=muse-headline-display])'] },
  ],
};

const parsers = {
  'cisco-hero': heroParser,
  'cisco-carousel': carouselParser,
  'cisco-accordion': accordionParser,
  'cisco-columns': columnsParser,
  'cisco-form': formParser,
  'cisco-cards': cardsParser,
  'cisco-logos': logosParser,
  'cisco-tiles': tilesParser,
  'cisco-stats': statsParser,
  'cisco-alert': alertParser,
};
const transformers = [cleanupTransformer, sectionsTransformer];

/* site-wide chrome and page switches (also in the DA metadata sheet) */
const SITE_METADATA = [
  ['nav-layout', 'stacked'],
  ['footer-layout', 'legal'],
  ['footer-style', 'light, inline'],
  ['color-scheme', 'light'],
  ['social-share', 'off'],
  ['peek', 'off'],
];

function executeTransformers(hookName, element, payload) {
  transformers.forEach((fn) => {
    try { fn(hookName, element, payload); } catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template) {
  const pageBlocks = [];
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch (e) { return; }
    matches.forEach((element) => {
      if (element.closest('[data-x-chrome]')) return;
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  }));
  return pageBlocks;
}

/** Runs in the live page: load lazy content, then stamp sections, tone, alignment and tabs. */
async function onLoad({ document }) {
  const win = document.defaultView;
  for (let y = 0; y < document.body.scrollHeight; y += 600) {
    win.scrollTo(0, y);
    // eslint-disable-next-line no-await-in-loop
    await new Promise((r) => setTimeout(r, 120));
  }
  win.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 800));

  const visible = (el) => { const r = el.getBoundingClientRect(); return r.height > 4 && win.getComputedStyle(el).display !== 'none'; };
  // header/footer experience fragments are the site chrome (other fragments are content)
  document.querySelectorAll('.cmp-experiencefragment--header, .cmp-experiencefragment--footer').forEach((x) => {
    (x.closest('.experiencefragment') || x).dataset.xChrome = '';
  });
  const isChrome = (el) => el.matches('[data-x-chrome], header, footer, script, style, noscript') || (el.querySelector('[data-x-chrome]') && !el.querySelector('h1'));
  // content root: the nearest ancestor of the first heading with 3+ visible components
  let root = document.querySelector('main') || document.body;
  let el = document.querySelector('h1') || document.querySelector('h2');
  while (el && el !== document.body) {
    const p = el.parentElement;
    const kids = [...p.children].filter((c) => visible(c) && !isChrome(c) && c.textContent.trim().length > 20);
    if (kids.length >= 3) { root = p; break; }
    el = p;
  }
  // video players: keep the poster image (hidden while the video plays)
  document.querySelectorAll('cds-brightcove, .cds-c-brightcove').forEach((v) => {
    const poster = v.querySelector('.vjs-poster img, img');
    const src = poster?.getAttribute('src');
    if (src && !src.startsWith('blob:')) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = poster.getAttribute('alt') || '';
      v.replaceWith(img);
    }
  });
  // container tabs ship a tab set and an accordion; keep the one that shows at this width
  root.querySelectorAll('[class*=cds-c-containertabs]').forEach((ct) => {
    if (!ct.matches('[class*=cds-c-containertabs]:not([class*=__])')) return;
    [...ct.querySelectorAll('[class*=containertabs__accordion-container], [class*=containertabs__tabs], .cmp-tabs')]
      .filter((v) => win.getComputedStyle(v).display === 'none').forEach((v) => v.remove());
  });
  // accordions: rich panels (cards, teasers, images) become tab sections, simple ones stay accordions
  root.querySelectorAll('.cmp-accordion').forEach((acc, ai) => {
    if (acc.closest('[data-x-chrome]')) return;
    const items = [...acc.querySelectorAll(':scope > .cmp-accordion__item, :scope > * > .cmp-accordion__item')];
    const rich = items.some((it) => it.querySelector('.cmp-accordion__panel .muse-card, .cmp-accordion__panel .cmp-teaser, .cmp-accordion__panel img'));
    items.forEach((it) => {
      const header = it.querySelector('.cmp-accordion__header');
      const title = (it.querySelector('.cmp-accordion__title') || header)?.textContent.replace(/\s+/g, ' ').trim() || '';
      if (rich) {
        const panel = it.querySelector('.cmp-accordion__panel');
        if (panel) {
          panel.dataset.xTab = `a${ai}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
          panel.dataset.xTabTitle = title;
        }
        header?.remove();
      } else if (header) {
        const h = document.createElement('h3');
        h.className = 'cmp-accordion__header';
        h.textContent = title;
        header.replaceWith(h);
      }
    });
    if (rich) acc.dataset.xTabbed = '';
  });
  // hidden duplicates (mobile/desktop variants, closed dialogs): not tab panels or accordion/carousel items
  const keep = '[role=tabpanel], [class*=accordion], [class*=carousel], [class*=tabs]';
  root.querySelectorAll('*').forEach((n) => {
    if (n.closest(keep) || n.querySelector(keep)) return;
    const cs = win.getComputedStyle(n);
    if (cs.display === 'none') n.dataset.xHidden = '';
  });
  const lum = (rgb) => {
    const m = (rgb || '').match(/\d+(\.\d+)?/g);
    if (!m) return 1;
    const [r, g, b] = m.map(Number).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let prevTone = '';
  [...root.children].filter((c) => visible(c) && !isChrome(c)).forEach((sec, i) => {
    const wrap = document.createElement('div');
    wrap.dataset.xSection = String(i);
    const textEl = [...sec.querySelectorAll('h1, h2, h3, p, a')].find((e) => visible(e) && e.textContent.trim());
    if (textEl) {
      const cs = win.getComputedStyle(textEl);
      if (lum(cs.color) > 0.5) wrap.dataset.xTone = 'dark';
      const heading = [...sec.querySelectorAll('h1, h2, h3, p')].find((e) => visible(e) && e.textContent.trim());
      if (heading && win.getComputedStyle(heading).textAlign === 'center') wrap.dataset.xAlign = 'center';
    } else if (prevTone) wrap.dataset.xTone = prevTone;
    prevTone = wrap.dataset.xTone || '';
    if (sec.querySelector('.cds-c-alerts')) wrap.dataset.xStyle = 'alert';
    sec.before(wrap);
    wrap.append(sec);
  });
  // tabs in the content (not the header mega menu, not carousel dots)
  root.querySelectorAll('[role=tablist]').forEach((list, li) => {
    if (list.closest('[data-x-chrome], [class*=carousel]')) return;
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const scope = list.closest('.cmp-tabs') || list.closest('[class*=tabs]:not([role=tablist])') || list.parentElement;
    const panels = [...scope.querySelectorAll('[role=tabpanel]')];
    if (!tabs.length || tabs.length !== panels.length) return;
    tabs.forEach((t, i) => {
      const title = t.textContent.replace(/\s+/g, ' ').trim();
      panels[i].dataset.xTab = `t${li}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
      panels[i].dataset.xTabTitle = title;
      panels[i].removeAttribute('hidden');
    });
    list.remove();
  });
}

function metadataBlock(document) {
  const get = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
  const rows = [['Title', document.title.trim()]];
  const desc = get('meta[name="description"]');
  if (desc) rows.push(['Description', desc]);
  const image = get('meta[property="og:image"]');
  if (image) {
    const img = document.createElement('img');
    img.src = new URL(image, 'https://www.cisco.com/').href;
    rows.push(['Image', img]);
  }
  SITE_METADATA.forEach((r) => rows.push(r));
  return WebImporter.Blocks.createBlock(document, { name: 'Metadata', cells: rows });
}

export default {
  onLoad,
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];
    const meta = metadataBlock(document);

    executeTransformers('beforeTransform', main, payload);
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      try { parsers[block.name](block.element, { document, url, params }); } catch (e) { console.error(`Failed to parse ${block.name}:`, e); }
    });
    executeTransformers('afterTransform', main, payload);

    // headings descend one level at a time (the source skips levels, e.g. H3 → H5); empty ones go
    main.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => { if (!h.textContent.trim()) h.remove(); });
    let last = 0;
    main.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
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
    // images are served from the site's own DA media (copied by migration-work/media), not cisco.com
    main.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      let abs = src;
      try { abs = new URL(src, 'https://www.cisco.com/').href; } catch (e) { /* keep */ }
      let mapped = IMAGE_MAP[src] || IMAGE_MAP[abs];
      if (!mapped) {
        // same asset on another cisco host (www / www-cloud)
        const path = abs.replace(/^https?:\/\/[^/]+/, '');
        const key = Object.keys(IMAGE_MAP).find((k) => /cisco\.com\//.test(k) && k.replace(/^https?:\/\/[^/]+/, '') === path);
        if (key) mapped = IMAGE_MAP[key];
      }
      if (mapped) img.setAttribute('src', mapped);
    });

    const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);
    // shared fragments get the same image rewrite as the page
    params.fragments.forEach(({ element }) => element.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (IMAGE_MAP[src]) img.setAttribute('src', IMAGE_MAP[src]);
    }));
    return [
      { element: main, path, report: { title: document.title, template: 'cisco', blocks: pageBlocks.map((b) => b.name) } },
      ...params.fragments,
    ];
  },
};
