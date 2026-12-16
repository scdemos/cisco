/* eslint-disable */
/* global WebImporter */
import { picture, textContent } from './cisco-shared.js';

/** muse-card group → cards (logos when the cards are images only). */
export default function parse(element, { document }) {
  const cards = [...element.querySelectorAll('.muse-card')].filter((c) => !c.parentElement.closest('.muse-card'));
  if (!cards.length) return;
  const rows = cards.map((card) => {
    const img = card.querySelector('.muse-card__image img, img');
    const body = textContent(document, card);
    const pic = picture(document, img);
    return [pic || '', body.length ? body : ''];
  });
  const logos = rows.every(([, body]) => !body) && rows.every(([pic]) => pic);
  const srcs = cards.map((c) => c.querySelector('img')?.getAttribute('src') || '');
  const icons = !logos && srcs.every((src) => src && (/\.svg(\?|$)/.test(src) || /icons?-and-shapes|\/icons?\//.test(src)));
  const name = logos ? 'Cards (logos)' : icons ? 'Cards (icons)' : 'Cards';
  const cells = rows.map(([pic, body]) => (logos ? [pic] : [pic, body]));
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name, cells }));
}
