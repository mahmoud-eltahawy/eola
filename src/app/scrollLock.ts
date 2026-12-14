/**
 * Freeze / release page scrolling. The window itself scrolls, so `overflow-hidden` on <html> is enough
 * (the scrollbar gutter is reserved in app.css, so the layout does not jump).
 */
export function setScrollLocked(locked: boolean): void {
  document.documentElement.classList.toggle('overflow-hidden', locked);
}
