import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { chooseSheets, PeekingSheets } from './PeekingSheets';

/** The same numbers each time, as Math.random would give. */
const steady = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test('shows the start of five beginner tunes, hidden from screen readers', () => {
  const { container } = render(<PeekingSheets random={steady(0)} />);
  const sheets = container.firstElementChild!;
  expect(sheets).toHaveAttribute('aria-hidden', 'true');
  expect(sheets.children).toHaveLength(5);
  // The time signature, and two lines of music, without the name.
  expect(sheets.children[0]).toHaveTextContent(/^44$/);
  expect(sheets.children[0].querySelectorAll('svg > g')).toHaveLength(2);
  expect(sheets.children[0]).toHaveStyle({ '--tilt': '-3.80deg' });
});

test('chooses five different tunes, each leaning the way its place does', () => {
  for (const value of [0, 0.3, 0.99]) {
    const sheets = chooseSheets(steady(value));
    expect(new Set(sheets.map(({ name }) => name)).size).toBe(5);
    expect(sheets.map(({ tilt }) => Math.sign(tilt))).toEqual([-1, 1, 1, -1, 1]);
  }
});

test('changes from one visit to the next', () => {
  const first = chooseSheets(steady(0.1, 0.7));
  const second = chooseSheets(steady(0.8, 0.2));
  expect(first.map(({ name }) => name)).not.toEqual(second.map(({ name }) => name));
  expect(first.map(({ tilt }) => tilt)).not.toEqual(second.map(({ tilt }) => tilt));
});
