/** A dot that replaces the mouse pointer, and opens up over anything clickable. */
export function createCursor(el: HTMLElement) {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.documentElement.classList.add('has-cursor');

  let x = 0;
  let y = 0;
  const update = (target: EventTarget | null) => el.classList.toggle('over', target instanceof Element && !!target.closest('a, button'));

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.classList.add('visible');
      update(e.target);
    },
    { passive: true },
  );
  // scrolling moves the page under a still pointer
  window.addEventListener('scroll', () => update(document.elementFromPoint(x, y)), { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('visible'));
  window.addEventListener('pointerdown', () => el.classList.add('down'));
  window.addEventListener('pointerup', () => el.classList.remove('down'));
}
