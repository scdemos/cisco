import { groupButtons } from '../../scripts/shared.js';

/**
 * Accordion: one row per item, title cell | content cell (text, lists, links).
 * Variant `media`: each item's content holds a picture; only one item is open at a time and,
 * from 900px, the open item's picture shows beside the list.
 * @param {Element} block
 */
export default function decorate(block) {
  const media = block.classList.contains('media');
  const list = document.createElement('div');
  list.className = 'accordion-items';
  const stage = media ? document.createElement('div') : null;
  if (stage) stage.className = 'accordion-media';

  const rows = [...block.children];
  const items = rows.map((row, i) => {
    const [titleCell, bodyCell] = row.children;
    const details = document.createElement('details');
    details.className = 'accordion-item';
    const summary = document.createElement('summary');
    summary.className = 'accordion-item-label';
    /* the label is a heading (outline and screen readers), unless the author already made it one */
    const authored = titleCell?.querySelector('h2, h3, h4, h5, h6');
    if (authored) summary.append(authored);
    else {
      const heading = document.createElement('h3');
      heading.append(...(titleCell?.childNodes || []));
      summary.append(heading);
    }
    const body = document.createElement('div');
    body.className = 'accordion-item-body';
    if (bodyCell) body.append(...bodyCell.childNodes);
    let pic = null;
    if (media) {
      pic = body.querySelector('picture');
      const holder = pic?.closest('p');
      if (pic) {
        const slot = document.createElement('div');
        slot.className = 'accordion-media-item';
        slot.append(pic.cloneNode(true));
        stage.append(slot);
        if (holder && !holder.textContent.trim()) holder.classList.add('accordion-item-picture');
      }
    }
    groupButtons(body);
    details.append(summary, body);
    if (media && i === 0) details.open = true;
    list.append(details);
    return { details, slot: pic ? stage.lastElementChild : null };
  });

  if (media) {
    const sync = () => items.forEach(({ details, slot }) => {
      if (slot) slot.hidden = !details.open;
    });
    items.forEach(({ details }) => {
      details.addEventListener('toggle', () => {
        if (details.open) {
          items.forEach((other) => {
            if (other.details !== details) other.details.open = false;
          });
        }
        if (!items.some((it) => it.details.open)) details.open = true;
        sync();
      });
    });
    sync();
  }

  block.replaceChildren(list, ...(stage ? [stage] : []));
}
