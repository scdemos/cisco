/* eslint-disable */
/* global WebImporter */
import { picture, textContent } from './cisco-shared.js';

/** Accordion (features accordion with an image per item, or plain Q&A) → accordion. */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('cds-features-accordion-item, .cmp-accordion__item')];
  if (!items.length) return;
  const heading = element.querySelector('.cds-c-features-accordion__title h2, :scope > h2');
  const before = heading ? heading.cloneNode(true) : null;
  let media = false;
  const rows = items.map((item) => {
    const titleEl = item.querySelector('.cmp-accordion__header, [class*=accordion-item__title]');
    const title = (titleEl || item.querySelector('h3, h4'))?.textContent.replace(/\s+/g, ' ').trim() || '';
    const panel = item.querySelector('.cmp-accordion__panel, [class*=__description-wrapper], [role=region]') || item;
    const body = textContent(document, panel, { skip: ['.cmp-accordion__header', '[class*=accordion-item__title]'] }).filter((n) => n.textContent.trim() !== title);
    const pic = picture(document, item.querySelector('img'));
    if (pic) { media = true; body.push(pic); }
    return [title, body.length ? body : ''];
  });
  const after = [...element.querySelectorAll('a.cds-c-cta')].filter((a) => !items.some((i) => i.contains(a)));
  const block = WebImporter.Blocks.createBlock(document, { name: media ? 'Accordion (media)' : 'Accordion', cells: rows });
  const frag = document.createElement('div');
  if (before) frag.append(before);
  frag.append(block);
  after.forEach((a) => { const p = document.createElement('p'); const s = document.createElement('strong'); const l = a.cloneNode(true); l.className = ''; l.textContent = a.textContent.trim(); s.append(l); p.append(s); frag.append(p); });
  element.replaceWith(frag);
}
