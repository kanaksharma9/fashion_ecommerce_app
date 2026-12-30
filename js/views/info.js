import { el } from '../core/dom.js';

export function renderInfo(container, page) {
  container.replaceChildren(
    el(
      'section',
      { className: 'page-section' },
      el('a', { className: 'back-link', href: '#home' }, '\u2190 Home'),
      el('h1', {}, page.title),
      el(
        'div',
        { className: 'info-prose' },
        ...page.paragraphs.map((text) => el('p', {}, text))
      )
    )
  );
}
