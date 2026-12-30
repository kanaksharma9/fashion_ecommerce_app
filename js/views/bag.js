import { PRODUCTS, getStock, imagePath } from '../data/products.js';
import { el, money } from '../core/dom.js';
import { changeQty, getBag, getTotal, subscribe } from '../core/store.js';

export function renderBag(container) {
  const section = el('section', { className: 'page-section' });
  container.replaceChildren(section);

  function draw() {
    const items = getBag();

    if (items.length === 0) {
      section.replaceChildren(
        el('a', { className: 'back-link', href: '#home' }, '\u2190 Home'),
        el('h1', {}, 'Your bag'),
        el(
          'div',
          { className: 'bag-empty' },
          el('p', { className: 'mute' }, 'Your bag is currently empty.'),
          el('a', { className: 'btn', href: '#shop' }, 'Start shopping')
        )
      );
      return;
    }

    const lines = items.map((item, index) => {
      const product = PRODUCTS[item.id];
      if (!product) return null;

      const colourIndex = Math.max(0, product.colours.indexOf(item.colour));
      const maxQty = getStock(product.id, colourIndex)[item.size] ?? 0;

      return el(
        'article',
        { className: 'bag-line' },
        el('img', {
          className: 'bag-thumb',
          src: imagePath(product, item.colour, 'front'),
          alt: `${product.name} in ${item.colour}`,
          width: 76,
          height: 76,
        }),
        el(
          'div',
          { className: 'bag-item-info' },
          el('a', { href: `#p-${product.id}` }, el('strong', {}, product.name)),
          el('span', { className: 'mute' }, `${item.colour} \u00B7 Size ${item.size}`)
        ),
        el(
          'div',
          { className: 'bag-qty' },
          el(
            'button',
            {
              type: 'button',
              'aria-label': `Decrease quantity of ${product.name}`,
              onClick: () => changeQty(index, -1),
            },
            '\u2212'
          ),
          el('span', { 'aria-label': `Quantity ${item.qty}` }, String(item.qty)),
          el(
            'button',
            {
              type: 'button',
              'aria-label': `Increase quantity of ${product.name}`,
              disabled: item.qty >= maxQty,
              onClick: () => changeQty(index, 1),
            },
            '+'
          )
        ),
        el('strong', { className: 'bag-subtotal' }, money(product.price * item.qty))
      );
    }).filter(Boolean);

    section.replaceChildren(
      el('a', { className: 'back-link', href: '#home' }, '\u2190 Home'),
      el('h1', {}, 'Your bag'),
      el('div', { className: 'bag-list' }, ...lines),
      el(
        'div',
        { className: 'bag-total' },
        el('h2', {}, 'Total'),
        el('h2', {}, money(getTotal()))
      )
    );
  }

  draw();
  return subscribe(draw);
}
