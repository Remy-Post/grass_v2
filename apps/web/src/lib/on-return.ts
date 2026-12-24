/**
 * Browsers keep a page they leave, and Chrome gets the next one ready early. Both can come on screen after
 * another page saved something newer, so this is the moment to read it again.
 */
export function onReturn(callback: () => void) {
  const onShow = (event: PageTransitionEvent) => {
    if (event.persisted) callback();
  };
  window.addEventListener('pageshow', onShow);
  document.addEventListener('prerenderingchange', callback);
  return () => {
    window.removeEventListener('pageshow', onShow);
    document.removeEventListener('prerenderingchange', callback);
  };
}
