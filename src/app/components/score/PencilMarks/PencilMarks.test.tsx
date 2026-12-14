import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { PencilMarks } from './PencilMarks';

test('draws lines and words, and lights up the one to rub out', () => {
  const line = [
    { x: 0, y: 0 },
    { x: 10, y: 10 },
  ];
  const words = { x: 5, y: 50, size: 24, text: '<b>soft</b>' };
  const marks = [
    { mark: { id: 1, colour: 'red' as const }, drawn: { lines: [line, line], width: 2 } },
    { mark: { id: 2, colour: 'blue' as const }, drawn: { lines: [], words, width: 2 } },
  ];
  const { rerender } = render(<PencilMarks marks={marks} />);
  const svg = screen.getByTestId('pencil-marks');
  expect(svg.querySelectorAll('path')).toHaveLength(1);
  expect(svg).toHaveTextContent('<b>soft</b>');
  rerender(<PencilMarks marks={marks} chosen={1} />);
  expect(svg.querySelectorAll('path')).toHaveLength(2);
});
