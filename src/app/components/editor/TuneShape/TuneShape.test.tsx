import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { TuneShape } from './TuneShape';

const path = (...pitches: number[]) => {
  const notes = pitches.map((midi, i) => ({ start: i * 960, length: 960, midi }));
  const { container } = render(<TuneShape notes={notes} />);
  return container.querySelector('path')?.getAttribute('d');
};

test('goes up with the tune, over the whole width', () => {
  expect(path(60, 72)).toBe('M2.0 22.0L46.0 22.0L134.0 2.0L178.0 2.0');
});

test('hardly moves for a half step, and is empty without notes', () => {
  expect(path(60, 61)).toBe('M2.0 13.4L46.0 13.4L134.0 10.6L178.0 10.6');
  expect(path()).toBeUndefined();
});
