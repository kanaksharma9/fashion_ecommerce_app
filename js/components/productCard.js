import { COLOURS, imagePath } from '../data/products.js';
import { el, money } from '../core/dom.js';

export function productCard(product, options = {}) {
  const { decorative = false } = options;
  const badge = product.id % 4 === 0 ? 'BESTSELLER' : product.id > 8 ? 'NEW' : '';
  const defaultColour = product.colours[0];

  const img = el('img', {
    src: imagePath(product, defaultColour, 'front'),
    alt: decorative ? '' : `${product.name} in ${defaultColour}`,
    loading: 'lazy',
    width: 600,
    height: 600,
  });

  const card = el(
    'a',
    {
      className: 'card',
      href: `#p-${product.id}`,
      'aria-hidden': decorative ? 'true' : null,
      tabindex: decorative ? '-1' : null,
      dataset: decorative ? {} : { productId: String(product.id) },
    },
    el('div', { className: 'card-media' }, img),
    el(
      'div',
      { className: 'card-meta' },
      el('small', { className: 'card-badge' }, badge),
      el('span', { className: 'card-name' }, product.name),
      el('strong', { className: 'card-price' }, money(product.price)),
      el(
        'div',
        { className: 'card-dots', 'aria-label': decorative ? null : 'Available colours' },
        ...product.colours.map((colour) =>
          el('span', {
            className: 'dot',
            title: colour,
            vars: { '--dot': COLOURS[colour] },
          })
        )
      )
    )
  );

  return card;
}
