import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import type { DrawnNote } from '@/app/components/score/ScoreExcerpt/layOut';
import { ExcerptNote } from './ExcerptNote';

const note: DrawnNote = { x: 0, step: 2, hollow: false, stem: true, flag: true, dotted: false };

/** How many flags the note has, counted in its path. */
function flagsOf(drawn: DrawnNote) {
  const { container } = render(
    <svg>
      <title>Note</title>
      <ExcerptNote note={drawn} x={40} />
    </svg>,
  );
  return container.querySelector('path')?.getAttribute('d')?.match(/q/g)?.length ?? 0;
}

test('draws one flag for a quaver, two for a semiquaver and three for a demisemiquaver', () => {
  expect(flagsOf(note)).toBe(1);
  expect(flagsOf({ ...note, extraFlags: 1 })).toBe(2);
  expect(flagsOf({ ...note, extraFlags: 2 })).toBe(3);
});

test('draws no flags on a note without one', () => {
  expect(flagsOf({ ...note, flag: false, extraFlags: 1 })).toBe(0);
});
