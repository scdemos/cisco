/* eslint-disable */
/* global WebImporter */
import { demoHref } from './cisco-shared.js';

/** Tile navigation (compact link tiles) → cards (text), one link per tile. */
export default function parse(element, { document }) {
  const links = [...element.querySelectorAll('a')].filter((a) => a.textContent.trim());
  if (!links.length) return;
  const cells = links.map((a) => {
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = demoHref(a.getAttribute('href'));
    link.textContent = a.textContent.replace(/\s+/g, ' ').trim();
    p.append(link);
    return [p];
  });
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'Cards (text)', cells }));
}
