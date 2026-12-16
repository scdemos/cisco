/* eslint-disable */
/* global WebImporter */

/** A grid of text items led by a display-size figure (39M, 1B, 750B+) → stats (figure | label). */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('.cmp-text')].filter((t) => t.querySelector('[class*=muse-headline-display]'));
  if (items.length < 2) return;
  const cells = items.map((t) => {
    const fig = t.querySelector('[class*=muse-headline-display]');
    const number = fig.textContent.replace(/\s+/g, ' ').trim();
    const label = t.textContent.replace(/\s+/g, ' ').trim().replace(number, '').trim();
    return [number, label];
  });
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'Stats', cells }));
}
