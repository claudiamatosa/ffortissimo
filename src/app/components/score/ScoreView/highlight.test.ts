import { expect, test } from 'vitest';
import { highlight } from './highlight';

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
