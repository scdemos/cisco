/* eslint-disable */
/* global WebImporter */

/**
 * Sections: every element stamped `data-x-section` (top-level components of the page, marked in
 * onLoad) starts a section. Dark sections get style `ink`, centered ones `center`; tab panels
 * (`data-x-tab`) become their own sections with Tab Id / Tab title.
 */
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const { document } = payload;
  const meta = (styles, extra = []) => {
    const rows = [];
    if (styles.length) rows.push(['Style', styles.join(', ')]);
    extra.forEach((r) => rows.push(r));
    return rows.length ? WebImporter.Blocks.createBlock(document, { name: 'Section Metadata', cells: rows }) : null;
  };
  const sections = [...element.querySelectorAll('[data-x-section]')].filter((sec) => {
    if (sec.textContent.trim() || sec.querySelector('img, table')) return true;
    sec.remove();
    return false;
  });
  sections.forEach((sec, i) => {
    const styles = [];
    if (sec.dataset.xStyle) styles.push(sec.dataset.xStyle);
    else if (sec.dataset.xTone === 'dark') styles.push('ink');
    if (sec.dataset.xAlign === 'center' && !sec.dataset.xStyle) styles.push('center');
    const tabs = [...sec.querySelectorAll('[data-x-tab]')];
    const m = meta(styles);
    if (tabs.length) {
      // intro of the tab group stays in this section; each panel becomes a tab section
      const marker = tabs[0];
      const tail = [];
      tabs.forEach((panel) => {
        const hr = document.createElement('hr');
        const tm = meta(styles, [['Tab Id', panel.dataset.xTab], ['Tab title', panel.dataset.xTabTitle]]);
        tail.push(hr, ...panel.childNodes, tm);
        panel.remove();
      });
      if (m) sec.append(m);
      sec.after(...tail);
    } else if (m) sec.append(m);
    if (i > 0) sec.before(document.createElement('hr'));
  });
}
