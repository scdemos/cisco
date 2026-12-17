/* eslint-disable */
/* global WebImporter */
import { demoHref, imgSrc, cta } from '../parsers/cisco-shared.js';

const REMOVE = [
  'script', 'style', 'noscript', 'iframe', 'link', 'meta',
  '[data-x-chrome]', '.cmp-experiencefragment--header', '.cmp-experiencefragment--footer',
  '#onetrust-consent-sdk', '[id*=onetrust]', '[class*=cookie]', '[class*=chatbot]', '[class*=chat-launcher]', '[class*=fw-c-chat]', '[class*=modal-chat]',
  '.backtotop', '.cds-c-secondarynav', '.cds-c-jumplinks__wrapper', '.lightboxdialog', '[class*=lightbox]',
  '.vjs-control-bar', '.vjs-loading-spinner', '.vjs-text-track-display', '.vjs-title-bar', '.vjs-big-play-button',
  '.cds-c-brightcove__button', '.cds-c-container-box__image-wrapper',
  '.cds-c-media-carousel__pagination', '[data-x-hidden]', 'svg', 'video', 'a[href^="#fw-c-"]',
  '.cmp-breadcrumb', '.breadcrumb', '[class*=brightcove__trt]', '.cds-c-brightcove__play',
];

/** Cleanup: chrome, players, decorative backgrounds and hidden UI; normalize links and CTAs. */
export default function transform(hookName, element, payload) {
  const { document } = payload;
  if (hookName === 'beforeTransform') {
    WebImporter.DOMUtils.remove(element, REMOVE);
    // video players: keep the poster image only
    element.querySelectorAll('cds-brightcove, .cds-c-brightcove').forEach((v) => {
      const poster = v.querySelector('.vjs-poster img, img');
      if (poster && imgSrc(poster)) { const img = document.createElement('img'); img.src = imgSrc(poster); img.alt = poster.alt || ''; v.replaceWith(img); } else v.remove();
    });
    // buttons that are not links (players, toggles) carry no content
    element.querySelectorAll('button').forEach((b) => { if (!b.closest('[role=tablist]')) b.remove(); });
  }
  if (hookName === 'afterTransform') {
    // remaining CTA links outside blocks: primary → strong, secondary → em
    element.querySelectorAll('a.cds-c-cta, a[class*=muse-button]').forEach((a) => {
      if (a.closest('table')) return;
      const p = cta(document, a);
      const host = a.closest('p, span.cds-c-cta__wrapper') || a;
      host.replaceWith(p);
    });
    element.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', demoHref(a.getAttribute('href'))));

    // empty wrappers left behind
    element.querySelectorAll('p, span, li, ul, ol').forEach((n) => { if (!n.textContent.trim() && !n.querySelector('img, picture')) n.remove(); });
    // tracking pixels and decorative textures
    element.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      let host = '';
      try { host = new URL(src, 'https://www.cisco.com/').hostname; } catch (e) { /* keep */ }
      // only the site's own and its video poster images: tracking pixels and ad beacons go
      const own = /(^|\.)cisco\.com$|boltdns\.net$/.test(host);
      if (!own || /\/textures\/|\/backgrounds\//.test(src)) (img.closest('p') || img).remove();
    });
  }
}
