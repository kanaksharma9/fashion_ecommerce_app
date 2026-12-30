export function createZoom(frame) {
  let touchZoomed = false;

  const setOrigin = (clientX, clientY) => {
    const rect = frame.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    frame.style.setProperty('--zoom-ox', `${x}%`);
    frame.style.setProperty('--zoom-oy', `${y}%`);
  };

  const reset = () => {
    touchZoomed = false;
    frame.classList.remove('is-zoomed');
    frame.style.setProperty('--zoom-scale', '1');
    frame.style.setProperty('--zoom-ox', '50%');
    frame.style.setProperty('--zoom-oy', '50%');
  };

  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    setOrigin(event.clientX, event.clientY);
    frame.classList.add('is-zoomed');
    frame.style.setProperty('--zoom-scale', '3');
  };

  const onLeave = (event) => {
    if (event.pointerType === 'touch') return;
    reset();
  };

  const onClick = (event) => {
    if (!window.matchMedia('(hover: none)').matches) return;
    if (touchZoomed) {
      reset();
    } else {
      touchZoomed = true;
      setOrigin(event.clientX, event.clientY);
      frame.classList.add('is-zoomed');
      frame.style.setProperty('--zoom-scale', '2.5');
    }
  };

  frame.addEventListener('pointermove', onMove);
  frame.addEventListener('pointerleave', onLeave);
  frame.addEventListener('click', onClick);

  return () => {
    frame.removeEventListener('pointermove', onMove);
    frame.removeEventListener('pointerleave', onLeave);
    frame.removeEventListener('click', onClick);
    reset();
  };
}
