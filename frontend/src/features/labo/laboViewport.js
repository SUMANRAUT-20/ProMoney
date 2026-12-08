export function observeLaboViewport(shell, viewport) {
  if (!shell || !viewport) return;

  // The on-screen keyboard can resize the visual viewport alone.
  function update() {
    if (viewport.scale !== 1) return;
    shell.style.setProperty('--labo-viewport-height', `${viewport.height}px`);
    shell.style.setProperty('--labo-viewport-top', `${viewport.offsetTop}px`);
  }

  update();
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
    shell.style.removeProperty('--labo-viewport-height');
    shell.style.removeProperty('--labo-viewport-top');
  };
}
