import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { VoiceLines } from './VoiceLines';

const measure = (start: number, top: number) => ({
  start,
  end: start + 400,
  left: 0,
  inner: 0,
  right: 400,
  top,
  gap: 10,
});
const draw = (line: [number, number][], measures = [measure(0, 40), measure(400, 140)]) => {
  render(<VoiceLines lines={[line]} measures={measures} anchors={[]} fifths={0} />);
  return screen.queryByTestId('voice-line')?.querySelector('path')?.getAttribute('d');
};

test('goes through the lines of the staff at the pitch, also between two notes', () => {
  // F5 is the top line, and E5 half a gap below it. Between them, half of that.
  expect(
    draw([
      [0, 77],
      [100, 76],
      [200, 76.5],
    ]),
  ).toMatch(/^M[\d.]+ 40.0L[\d.]+ 45.0L[\d.]+ 42.5$/);
});

test('goes on in the next line of music', () => {
  expect(
    draw([
      [300, 77],
      [500, 77],
    ]),
  ).toMatch(/^M[\d.]+ 40.0M[\d.]+ 140.0$/);
});

test('draws nothing outside the score', () => {
  expect(
    draw([
      [900, 77],
      [950, 77],
    ]),
  ).toBeUndefined();
});
