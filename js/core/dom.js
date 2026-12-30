const PLACEHOLDER = 'assets/images/placeholder.svg';

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'dataset') {
      Object.assign(node.dataset, value);
    } else if (key === 'vars') {
      for (const [varName, varVal] of Object.entries(value)) {
        node.style.setProperty(varName, varVal);
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }

  if (tag === 'img') {
    node.addEventListener('error', () => {
      if (node.dataset.fallbackApplied) return;
      node.dataset.fallbackApplied = '1';
      node.src = PLACEHOLDER;
    });
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  return node;
}

export const money = (amount) => `\u20B9${Number(amount).toLocaleString('en-IN')}`;
