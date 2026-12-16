/* eslint-disable */
/* global WebImporter */
import { picture, textContent } from './cisco-shared.js';

/** Text overlay / hero → hero (banner when text sits on a full-bleed image or video). */
export default function parse(element, { document }) {
  const img = element.querySelector('.vjs-poster img, picture img, img');
  const pic = picture(document, img);
  const body = textContent(document, element);
  if (!body.length) return;
  const banner = element.matches('.cds-c-text-overlay, [class*=text-overlay]') || element.dataset.xTone === 'dark';
  const cells = [];
  if (pic) cells.push([pic]);
  cells.push([body]);
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: banner ? 'Hero (banner)' : 'Hero', cells }));
}
