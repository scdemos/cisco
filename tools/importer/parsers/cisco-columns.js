/* eslint-disable */
/* global WebImporter */
import { picture, textContent } from './cisco-shared.js';

/** Media split (image beside text) → columns (media). */
export default function parse(element, { document }) {
  const img = element.querySelector('img');
  const body = textContent(document, element);
  if (!body.length) return;
  const pic = picture(document, img);
  const imgFirst = img && element.innerHTML.indexOf('<img') < element.innerHTML.search(/<h[1-6]/);
  const row = pic ? (imgFirst ? [pic, body] : [body, pic]) : [body];
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: pic ? 'Columns (media)' : 'Columns', cells: [row] }));
}
