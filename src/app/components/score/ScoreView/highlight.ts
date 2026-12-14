import { bottomOf } from './geometry';
import type { DrawnMeasure } from './useDrawnScore';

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

/** Room for stems, high and low notes and symbols around a staff, in line gaps. */
const AROUND = 3;
/** The most space to keep clear above and below a line of music, in pixels, so that the next one comes into view. */
const MOST_ABOVE = 40;
const MOST_BELOW = 80;

/**
 * Scrolls the area around the score, never the page, to the line of music that a note is on. The whole line counts, not
 * the note, or the score would go up and down with the melody where there is little height.
 */
export function keepInView(note: Element, canvas: Element, line: Pick<DrawnMeasure, 'top' | 'gap' | 'bottom'>) {
  const viewport = note.closest('[data-score-viewport]');
  if (!viewport) return;
  const frame = viewport.getBoundingClientRect();
  const own = note.getBoundingClientRect();
  const origin = canvas.getBoundingClientRect().top;
  let top = origin + line.top - AROUND * line.gap;
  let bottom = origin + bottomOf(line) + AROUND * line.gap;
  const isNoteShown = own.top >= frame.top && own.bottom <= frame.bottom;
  if (!isNoteShown) {
    top = Math.min(top, own.top);
    bottom = Math.max(bottom, own.bottom);
  }
  const room = frame.height - (bottom - top);
  const above = Math.max(0, Math.min(MOST_ABOVE, room / 4));
  const below = Math.max(0, Math.min(MOST_BELOW, room / 4));
  if (isNoteShown && top >= frame.top + above && bottom <= frame.bottom - below) return;
  // Where there is room, a third of the way down, with the lines that come next below it.
  const by = top - frame.top - Math.max(0, Math.min(frame.height / 3, room - below));
  if (Math.abs(by) < 1) return;
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  viewport.scrollBy({ top: by, behavior: smooth ? 'smooth' : 'auto' });
}
