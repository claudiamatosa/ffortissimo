import { expect, test } from 'vitest';
import { sampleOpen, withTriplet } from '@/test/projects';
import { layOut } from './layOut';

const { score } = sampleOpen();

test('starts each line on a new measure, with every note in the right order', () => {
  const lines = layOut(score, 2);
  expect(lines).toHaveLength(2);
  expect(lines[0].notes).toHaveLength(16);
  for (const { notes, bars } of lines) {
    const xs = notes.map(({ x }) => x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(bars.at(-1)).toBe(1);
  }
});

test('puts notes on the right line or space', () => {
  // G4, A4, B4 and C5. The bottom line is E4, and each step up is one line or space.
  expect(
    layOut(score, 1)[0]
      .notes.slice(0, 4)
      .map(({ step }) => step),
  ).toEqual([2, 3, 4, 5]);
});

test('starts where the music does, and ends when it ends', () => {
  const late = { ...score, notes: score.notes.filter(({ start }) => start >= 3840 * 2) };
  expect(layOut(late, 1)[0].notes[0].x).toBeLessThan(0.1);
  expect(layOut({ ...score, measures: 2 }, 3)).toHaveLength(1);
  expect(layOut({ ...score, notes: [] }, 3)).toEqual([]);
});

test('gives busy music fewer measures in a line', () => {
  const busy = {
    ...score,
    notes: Array.from({ length: 64 }, (_, i) => ({ start: i * 240, length: 240, midi: 69 })),
  };
  expect(layOut(busy, 1)[0].notes).toHaveLength(16);
});

test('shows only the signs that the key does not have already', () => {
  const inG = layOut(
    {
      ...score,
      notes: [
        { start: 0, length: 960, midi: 78 },
        { start: 960, length: 960, midi: 77 },
      ],
    },
    1,
  );
  expect(inG[0].notes.map(({ sign }) => sign)).toEqual([undefined, 'natural']);
  expect(layOut(withTriplet().score, 1)[0].notes.length).toBeGreaterThan(8);
});

test('leaves room for every note, also where a short one comes before a long one', () => {
  // The last measure of a line of Ode to Joy.
  const notes = [
    { start: 0, length: 1440, midi: 78 },
    { start: 1440, length: 480, midi: 76 },
    { start: 1920, length: 1920, midi: 76 },
  ];
  const [{ notes: drawn }] = layOut({ ...score, notes, measures: 4 }, 1);
  expect(drawn[2].x - drawn[1].x).toBeGreaterThan(0.05);
  expect(drawn[0].x).toBe(0);
  expect(drawn[2].x).toBeLessThan(0.25);
});
