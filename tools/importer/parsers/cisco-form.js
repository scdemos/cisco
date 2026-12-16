/* eslint-disable */
/* global WebImporter */

/** Eloqua form → form block on the shared demo endpoint (fields come from /forms/<page>.json). */
export default function parse(element, { document, url }) {
  const name = new URL(url).pathname.split('/').filter(Boolean).filter((s) => !/^index/.test(s)).pop()?.replace(/\.html$/, '') || 'contact';
  const link = document.createElement('a');
  link.href = `/forms/${name}.json`;
  link.textContent = `/forms/${name}.json`;
  const endpoint = document.createElement('a');
  endpoint.href = 'https://demo.bbird.live/contact-us/';
  endpoint.textContent = 'https://demo.bbird.live/contact-us/';
  element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'Form', cells: [[link], [endpoint]] }));
}
