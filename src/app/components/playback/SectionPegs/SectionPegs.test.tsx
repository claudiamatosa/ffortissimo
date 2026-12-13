import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { DrawnMeasure } from '@/app/components/score/ScoreView/useDrawnScore';
import { SectionPegs } from './SectionPegs';

/** Four measures of 100 pixels in one line. */
const measures: DrawnMeasure[] = [0, 1, 2, 3].map((i) => ({
  start: i * 3840,
  end: (i + 1) * 3840,
  left: i * 100,
  right: (i + 1) * 100,
  inner: i * 100,
  top: 40,
  gap: 10,
}));
// Not in the pretend browser that unit tests run in.
beforeEach(() => {
  Object.assign(HTMLElement.prototype, { setPointerCapture: vi.fn(), hasPointerCapture: () => true });
});
afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture');
  Reflect.deleteProperty(HTMLElement.prototype, 'hasPointerCapture');
});

const show = () => {
  const onChange = vi.fn();
  render(
    <div>
      <SectionPegs from={3840} to={3 * 3840} measures={measures} onChange={onChange} />
    </div>,
  );
  const drag = (end: 'first' | 'last', x: number) =>
    fireEvent.pointerMove(screen.getByTestId(`peg-${end}`), { clientX: x, clientY: 60 });
  return { onChange, drag };
};

test('puts a peg at each end of the section', () => {
  show();
  expect(screen.getByTestId('peg-first')).toHaveStyle({ left: '100px' });
  expect(screen.getByTestId('peg-last')).toHaveStyle({ left: '300px' });
});

test('moves one end of the section to the measure it is dragged to', () => {
  const { onChange, drag } = show();
  drag('last', 350);
  expect(onChange).toHaveBeenLastCalledWith({ first: 1, last: 3 });
  drag('first', 50);
  expect(onChange).toHaveBeenLastCalledWith({ first: 0, last: 2 });
});

test('keeps at least one measure, and waits for another one', () => {
  const { onChange, drag } = show();
  drag('first', 150);
  expect(onChange).not.toHaveBeenCalled();
  drag('first', 380);
  expect(onChange).toHaveBeenLastCalledWith({ first: 2, last: 2 });
});
