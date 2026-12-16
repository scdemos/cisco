/* eslint-disable */
/* global WebImporter */
import { picture, textContent } from './cisco-shared.js';

/** Media carousel → carousel (one row per slide: image | content), title above it. */
export default function parse(element, { document }) {
  const slides = [...element.querySelectorAll('.cds-c-media-carousel__card, .cmp-carousel__item, [class*=carousel__slide]')];
  if (!slides.length) return;
  const title = element.querySelector('.cds-c-media-carousel__title, .cds-c-media-carousel__header h2');
  const rows = slides.map((s) => [picture(document, s.querySelector('img')) || '', textContent(document, s)]);
  const frag = document.createElement('div');
  if (title) { const h = document.createElement('h2'); h.textContent = title.textContent.trim(); frag.append(h); }
  frag.append(WebImporter.Blocks.createBlock(document, { name: 'Carousel (stories)', cells: rows }));
  element.replaceWith(frag);
}
