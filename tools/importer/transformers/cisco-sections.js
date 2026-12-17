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
  // sections that repeat across pages are authored once as a fragment and placed with a link
  // matched on the whole text, so a different section under the same heading stays inline
  const REPEATS = [{
    text: 'start your transformation journey unlock the expertise and resources to help you succeed. connect with a cisco representative or find partners to deliver your business outcomes. contact cisco work with our partners',
    path: '/fragments/start-your-transformation-journey',
  }];
  sections.forEach((sec) => {
    const text = sec.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    const path = REPEATS.find((r) => r.text === text)?.path;
    if (!path || !payload.params) return;
    const frag = document.createElement('div');
    frag.append(...[...sec.childNodes].map((n) => n.cloneNode(true)));
    payload.params.fragments = payload.params.fragments || [];
    if (!payload.params.fragments.some((f) => f.path === path)) payload.params.fragments.push({ element: frag, path });
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = `https://main--cisco--scdemos.aem.page${path}`;
    a.textContent = a.href;
    p.append(a);
    sec.replaceChildren(p);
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
