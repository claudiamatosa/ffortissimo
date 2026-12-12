/** The note or rest itself, without the symbols around it. */
export const bodyOf = (element: SVGGElement) => element.querySelector<SVGGElement>('.vf-note') ?? element;

/** Draws a box behind a note. Returns how to take it away. */
export function highlight(element: SVGGElement, kind: 'current' | 'selected') {
  // One attribute for each kind, as the selected note can also be the one that is played.
  element.toggleAttribute(`data-${kind}`, true);
  const box = bodyOf(element).getBBox();
  const glow = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  const shape = {
    x: box.x - 5,
    y: box.y - 6,
    width: box.width + 10,
    height: box.height + 12,
    rx: 4,
    'data-glow': kind,
  };
  for (const [name, value] of Object.entries(shape)) glow.setAttribute(name, String(value));
  element.before(glow);
  return () => {
    element.removeAttribute(`data-${kind}`);
    glow.remove();
  };
}

/** Scrolls only the score's own viewport, never the page. */
export function keepInView(element: Element) {
  const viewport = element.closest('[data-score-viewport]');
  if (!viewport) return;
  const note = element.getBoundingClientRect();
  const frame = viewport.getBoundingClientRect();
  if (note.top > frame.top + 40 && note.bottom < frame.bottom - 80) return;
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  viewport.scrollBy({ top: note.top - frame.top - frame.height / 3, behavior: smooth ? 'smooth' : 'auto' });
}
