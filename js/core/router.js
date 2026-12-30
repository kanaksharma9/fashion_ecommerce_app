export function startRouter(resolveRoute) {
  let cleanup = null;

  function render() {
    if (typeof cleanup === 'function') {
      cleanup();
      cleanup = null;
    }

    const raw = location.hash.slice(1);
    const hash = raw ? decodeURIComponent(raw) : 'home';
    const next = resolveRoute(hash);
    if (typeof next === 'function') cleanup = next;
  }

  window.addEventListener('hashchange', render);
  render();

  return () => {
    window.removeEventListener('hashchange', render);
    if (typeof cleanup === 'function') cleanup();
  };
}
