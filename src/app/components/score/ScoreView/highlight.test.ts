import { afterEach, expect, test, vi } from 'vitest';
import { highlight, keepInView } from './highlight';

afterEach(() => vi.unstubAllGlobals());

test('leaves a selected note marked when playback moves on from it', () => {
  const note = document.body
    .appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
    .appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g'));
  Object.assign(note, { getBBox: () => ({ x: 0, y: 0, width: 10, height: 30 }) });
  const deselect = highlight(note, 'selected');
  const moveOn = highlight(note, 'current');
  expect(note.matches('[data-selected][data-current]')).toBe(true);
  moveOn();
  expect(note.matches('[data-selected]:not([data-current])')).toBe(true);
  deselect();
  expect(note.matches('[data-selected], [data-current]')).toBe(false);
  expect(document.querySelectorAll('rect')).toHaveLength(0);
});

/** One line of music, with notes at different heights, in an area of some height that really scrolls. */
function setUpLine(height: number) {
  document.body.innerHTML = '<div data-score-viewport><div><svg><g></g></svg></div></div>';
  const viewport = document.body.firstElementChild as HTMLElement;
  const canvas = viewport.firstElementChild as HTMLElement;
  const note = document.querySelector('g')!;
  const line = { top: 100, gap: 10 };
  let scrolled = 0;
  let scrolls = 0;
  const box = (element: Element, top: () => number, tall: number) =>
    Object.assign(element, {
      getBoundingClientRect: () => ({ top: top(), bottom: top() + tall, height: tall }),
    });
  box(viewport, () => 0, height);
  box(canvas, () => -scrolled, 2000);
  Object.assign(viewport, {
    scrollBy: ({ top }: { top: number }) => {
      scrolled += top;
      scrolls++;
    },
  });
  return {
    play: (at: number, on = line) => {
      box(note, () => at - scrolled, 35);
      keepInView(note, canvas, on);
    },
    scrolls: () => scrolls,
    isInView: (top: number, bottom: number) => top - scrolled >= 0 && bottom - scrolled <= height,
  };
}

test.each([900, 420, 220, 150])('scrolls at most once for a line of music, %i pixels high', (height) => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const { play, scrolls, isInView } = setUpLine(height);
  for (const top of [130, 110, 90, 75, 90, 110, 130]) play(top);
  expect(scrolls()).toBeLessThanOrEqual(1);
  expect(isInView(75, 165)).toBe(true);
  const before = scrolls();
  // The next line, far below.
  for (const top of [1130, 1080, 1130]) play(top, { top: 1100, gap: 10 });
  expect(scrolls()).toBe(before + 1);
  expect(isInView(1080, 1165)).toBe(true);
});

test('shows a note far above its line, and keeps still in an area too low for one', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const high = setUpLine(150);
  high.play(1130, { top: 1100, gap: 10 });
  high.play(1010, { top: 1100, gap: 10 });
  expect(high.isInView(1010, 1045)).toBe(true);
  const low = setUpLine(80);
  for (const top of [1110, 1100, 1110]) low.play(top, { top: 1100, gap: 10 });
  expect(low.scrolls()).toBe(1);
});
