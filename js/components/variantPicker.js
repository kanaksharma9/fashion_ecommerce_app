import { COLOURS, getStock } from '../data/products.js';
import { el, money } from '../core/dom.js';
import { addItem } from '../core/store.js';

const stockLabel = (qty) => (qty <= 0 ? 'Out of stock' : qty < 3 ? `${qty} left` : 'In stock');

export function variantPicker(product, onColourChange) {
  let colourIndex = 0;
  let selectedSize = null;
  let statusMessage = '';

  const root = el('div', { className: 'picker' });

  function render() {
    const activeColour = product.colours[colourIndex];
    const stock = getStock(product.id, colourIndex);

    const swatches = product.colours.map((name, idx) => {
      const lacksSelected = Boolean(selectedSize && !getStock(product.id, idx)[selectedSize]);
      const label = lacksSelected ? `${name}, out of stock in ${selectedSize}` : name;

      return el('button', {
        type: 'button',
        className: `swatch${idx === colourIndex ? ' is-selected' : ''}${lacksSelected ? ' is-out' : ''}`,
        'aria-label': label,
        'aria-pressed': String(idx === colourIndex),
        title: name,
        vars: { '--swatch': COLOURS[name] },
        onClick: () => {
          colourIndex = idx;
          statusMessage = '';
          if (selectedSize && !getStock(product.id, colourIndex)[selectedSize]) {
            selectedSize = null;
          }
          if (typeof onColourChange === 'function') {
            onColourChange(product.colours[colourIndex], colourIndex);
          }
          render();
        },
      });
    });

    const sizes = Object.entries(stock).map(([size, qty]) =>
      el(
        'button',
        {
          type: 'button',
          className: `size-btn${size === selectedSize ? ' is-selected' : ''}`,
          disabled: qty <= 0,
          'aria-pressed': String(size === selectedSize),
          onClick: () => {
            selectedSize = size;
            statusMessage = '';
            render();
          },
        },
        size,
        el('small', {}, stockLabel(qty))
      )
    );

    const message =
      statusMessage ||
      (selectedSize ? `${selectedSize}: ${stockLabel(stock[selectedSize])}` : 'Select a size');

    const buyBtn = el(
      'button',
      {
        type: 'button',
        className: 'buy-btn',
        disabled: !selectedSize,
        onClick: () => {
          if (!selectedSize) return;
          const added = addItem(product.id, product.colours[colourIndex], selectedSize);
          statusMessage = added
            ? `Added ${product.name} (${product.colours[colourIndex]}, ${selectedSize}) to your bag.`
            : 'All available stock is in your bag';
          render();
        },
      },
      'Add to cart'
    );

    root.replaceChildren(
      el('h2', { className: 'picker-title' }, product.name),
      el('p', { className: 'picker-price' }, money(product.price)),
      el('p', { className: 'picker-desc' }, product.description),
      el('p', { className: 'picker-label' }, `Colour: ${activeColour}`),
      el('div', { className: 'swatch-row', role: 'group', 'aria-label': 'Select colour' }, ...swatches),
      el('div', { className: 'size-row', role: 'group', 'aria-label': 'Select size' }, ...sizes),
      el('p', { className: 'picker-status', role: 'status', 'aria-live': 'polite' }, message),
      buyBtn
    );
  }

  render();
  return root;
}
