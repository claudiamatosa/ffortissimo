import { expect, test } from 'vitest';
import { sampleOpen, withTriplet } from '@/test/projects';
import { layOut } from './layOut';
import { startOf, WIDTH } from './staff';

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

/** The least distance between notes in the picture, where they would not touch. */
const CLEAR = 12;
const distances = (line: ReturnType<typeof layOut>[number], fifths: number) =>
  line.notes.slice(1).map(({ x }, i) => (x - line.notes[i].x) * (WIDTH - startOf(fifths)));

test.each([
  ['sixteenths', 240, 69],
  ['sixteenths with signs', 240, 70],
  ['eighths', 480, 69],
  ['dotted eighths', 720, 69],
])('keeps %s apart, with fewer measures in a line', (_, length, midi) => {
  const notes = Array.from({ length: (8 * 3840) / length }, (_, i) => ({ start: i * length, length, midi }));
  const lines = layOut({ ...score, notes }, 4);
  for (const line of lines) expect(Math.min(...distances(line, score.key.fifths))).toBeGreaterThan(CLEAR);
  expect(lines[0].bars.length).toBeLessThan(4);
});

test('keeps notes in order where one bar has more than fit', () => {
  const notes = Array.from({ length: 64 }, (_, i) => ({ start: i * 60, length: 60, midi: 69 }));
  const [line] = layOut({ ...score, notes, measures: 1 }, 1);
  expect(Math.min(...distances(line, score.key.fifths))).toBeGreaterThan(0);
  expect(line.notes.at(-1)!.x).toBeLessThan(1);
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
  // The last bar of a line of Ode to Joy.
  const notes = [
    { start: 0, length: 1440, midi: 78 },
    { start: 1440, length: 480, midi: 76 },
    { start: 1920, length: 1920, midi: 76 },
  ];
  const [{ notes: drawn }] = layOut({ ...score, notes, measures: 4 }, 1);
  const [first, second] = distances({ notes: drawn, bars: [] }, score.key.fifths);
  expect(second).toBeGreaterThan(CLEAR);
  expect(first).toBeGreaterThan(second);
});

test('joins quavers and semiquavers within a beat, and gives semiquavers a second flag', () => {
  const quarter = 960;
  const notes = [0, 0.5, 1, 1.25, 1.5, 1.75].map((beat, i) => ({
    ...score.notes[0],
    start: beat * quarter,
    length: (i < 2 ? 0.5 : 0.25) * quarter,
  }));
  const [line] = layOut({ ...score, notes, measures: 1 }, 1);
  expect(line.beams).toEqual([
    [0, 1],
    [2, 5],
  ]);
  expect(line.notes.map(({ extraFlags }) => extraFlags ?? 0)).toEqual([0, 0, 1, 1, 1, 1]);
});
