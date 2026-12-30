import { el } from '../core/dom.js';

export function createTabs(names, onSelect, initialName = names[0]) {
  let active = names.includes(initialName) ? initialName : names[0];
  const container = el('div', { className: 'tabs', role: 'group', 'aria-label': 'Product categories' });

  function render() {
    container.replaceChildren(
      ...names.map((name) =>
        el(
          'button',
          {
            type: 'button',
            className: 'tab',
            'aria-pressed': String(name === active),
            onClick: () => select(name),
          },
          name
        )
      )
    );
  }

  function select(name) {
    if (!names.includes(name)) return;
    active = name;
    render();
    if (typeof onSelect === 'function') onSelect(active);
  }

  render();

  return {
    element: container,
    select,
    getActive: () => active,
  };
}
