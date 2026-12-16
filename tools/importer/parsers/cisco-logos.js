/* eslint-disable */
/* global WebImporter */
import { picture } from './cisco-shared.js';

/** Image list (customer / partner logo wall) → cards (logos). */
export default function parse(element, { document }) {
  const imgs = [...element.querySelectorAll('img')];
  if (!imgs.length) return;
  const cells = imgs.map((img) => [picture(document, img)]).filter(([p]) => p);
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'Cards (logos)', cells }));
}
