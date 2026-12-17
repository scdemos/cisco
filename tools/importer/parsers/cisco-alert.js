/* eslint-disable */
/* global WebImporter */
import { demoHref } from './cisco-shared.js';

/**
 * Alert bar (the thin band under the header, different per page) → default content: the title
 * as H2, the description and the link. Its section gets the `alert` style (stamped in onLoad).
 */
export default function parse(element, { document }) {
  const title = element.querySelector('h2, h3, .cmp-teaser__title');
  const desc = element.querySelector('.cmp-teaser__description');
  const link = element.querySelector('a[href]');
  const frag = document.createElement('div');
  if (title) { const h = document.createElement('h2'); h.textContent = title.textContent.replace(/\s+/g, ' ').trim(); frag.append(h); }
  const descText = desc?.textContent.replace(/\s+/g, ' ').trim();
  if (descText) { const p = document.createElement('p'); p.textContent = descText; frag.append(p); }
  if (link) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = demoHref(link.getAttribute('href'));
    a.textContent = link.textContent.replace(/\s+/g, ' ').trim();
    p.append(a);
    frag.append(p);
  }
  element.replaceWith(frag);
}
