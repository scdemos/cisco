/* eslint-disable */
/* global WebImporter */
// Shared helpers for the Cisco parsers (bundled into the import script).

const SCOPE = [
  '/', '/site/us/en/products/index.html', '/site/us/en/solutions/index.html', '/c/en/us/support/index.html',
  '/site/us/en/learn/index.html', '/site/us/en/about/why-cisco/index.html', '/site/us/en/buy/index.html',
  '/site/us/en/partners/index.html', '/site/us/en/products/trials-demos.html',
  '/site/us/en/about/contact-cisco/index.html', '/site/us/en/about/index.html',
  '/site/us/en/products/networking/switches/index.html', '/site/us/en/about/legal/privacy.html',
];

/** Demo path for a Cisco link: in-scope pages become site paths, the rest stay on cisco.com. */
export function demoHref(raw) {
  if (!raw || raw.startsWith('#') || /^(mailto|tel|javascript):/i.test(raw)) return raw;
  // the site's own form sheets and fragments (the importer would resolve them on cisco.com)
  if (/^\/(forms|fragments)\//.test(raw)) return `https://main--cisco--scdemos.aem.page${raw}`;
  let url;
  try { url = new URL(raw, 'https://www.cisco.com/'); } catch (e) { return raw; }
  if (!/(^|\.)cisco\.com$/.test(url.hostname) || url.hostname !== 'www.cisco.com') return url.href;
  const path = url.pathname;
  if (SCOPE.includes(path)) {
    // same-site links: the importer makes relative links absolute on the source host, so point
    // them at the demo site; Edge Delivery serves them as site-relative links
    return `https://main--cisco--scdemos.aem.page${path.replace(/index\.html$/, '').replace(/\.html$/, '')}${url.hash}`;
  }
  return `https://www.cisco.com${path}${url.search}${url.hash}`;
}

/** Absolute image URL from an <img> (srcset/data-src aware). */
export function imgSrc(img) {
  const src = img.getAttribute('src') || img.getAttribute('data-src') || '';
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return '';
  try { return new URL(src, 'https://www.cisco.com/').href; } catch (e) { return ''; }
}

export function picture(document, img) {
  if (!img) return '';
  const src = imgSrc(img);
  if (!src) return '';
  const el = document.createElement('img');
  el.src = src;
  el.alt = img.getAttribute('alt') || '';
  return el;
}

/** A CTA link: primary → <strong>, secondary → <em>, text link → plain, in its own <p>. */
export function cta(document, a) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = demoHref(a.getAttribute('href'));
  link.textContent = a.textContent.replace(/\s+/g, ' ').trim();
  const cls = a.className || '';
  if (/--primary|muse-button--primary/.test(cls)) {
    const s = document.createElement('strong'); s.append(link); p.append(s);
  } else if (/--secondary|--tertiary|muse-button--secondary/.test(cls)) {
    const e = document.createElement('em'); e.append(link); p.append(e);
  } else p.append(link);
  return p;
}

/** Text-ish content of a container as clean elements: headings, paragraphs, lists, CTAs. */
export function textContent(document, root, { skip = [] } = {}) {
  const out = [];
  const seen = new Set();
  root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, a.cds-c-cta, a[class*=muse-button], .muse-card__pretitle').forEach((el) => {
    if (skip.some((s) => el.closest(s))) return;
    if ([...seen].some((s) => s.contains(el))) return;
    if (el.closest('nav[role=tablist], [role=tablist], button')) return;
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (el.tagName === 'A') { out.push(cta(document, el)); seen.add(el); return; }
    if (/^(P|H\d)$/.test(el.tagName) && el.querySelector('a.cds-c-cta, a[class*=muse-button]')) return;
    const clone = el.cloneNode(true);
    clone.querySelectorAll('a').forEach((a) => a.setAttribute('href', demoHref(a.getAttribute('href'))));
    clone.querySelectorAll('img, picture, svg, button').forEach((n) => n.remove());
    if (el.classList.contains('muse-card__pretitle')) {
      const p = document.createElement('p'); p.textContent = text; out.push(p);
    } else out.push(clone);
    seen.add(el);
  });
  return out;
}
