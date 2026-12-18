import { expect, test } from 'vitest';
import { readTune, TUNES } from './tunes';

test('keeps every note the same distance from the next, whatever its length', () => {
  const [line] = readTune('C C/ C/ C- | C-. C');
  const gaps = line.notes.slice(1).map(({ x }, i) => x - line.notes[i].x);
  // The gap over the bar line is a little wider, as it holds the bar line.
  expect(gaps[0]).toBeCloseTo(gaps[1]);
  expect(gaps[1]).toBeCloseTo(gaps[2]);
  expect(gaps[4]).toBeCloseTo(gaps[0]);
  expect(gaps[3]).toBeGreaterThan(gaps[0]);
});

test('puts on a line the bars that fit, and the rest on the next, without stretching', () => {
  const crotchets = readTune('C D E F | G A B c | C D E F | G A B c');
  const quavers = readTune('C/ D/ E/ F/ G/ A/ | C/ D/ E/ F/ G/ A/', 3);
  expect(crotchets.map(({ bars }) => bars.length)).toEqual([2, 2]);
  expect(quavers.map(({ bars }) => bars.length)).toEqual([1, 1]);
  expect(crotchets[0].bars.at(-1)).toBeLessThan(1);
  // The same gap on every line, where the notes start in the same place.
  expect(crotchets[1].notes[1].x - crotchets[1].notes[0].x).toBeCloseTo(
    crotchets[0].notes[1].x - crotchets[0].notes[0].x,
  );
});

test('refuses what isn’t a note, and a bar that isn’t its number of beats', () => {
  expect(() => readTune('C H')).toThrow('Not a note: H');
  expect(() => readTune('C D E- F')).toThrow('A bar of 5 beats');
  expect(() => readTune('C D E F', 3)).toThrow('A bar of 4 beats');
});

test('reads quavers, dotted notes and the octave above', () => {
  const [line] = readTune('B. A/ d | A-.', 3);
  expect(line.notes.map(({ step, flag, dotted, hollow }) => ({ step, flag, dotted, hollow }))).toEqual([
    { step: 4, flag: false, dotted: true, hollow: false },
    { step: 3, flag: true, dotted: false, hollow: false },
    { step: 6, flag: false, dotted: false, hollow: false },
    { step: 3, flag: false, dotted: true, hollow: true },
  ]);
});

test('reads slurs, and leaves out one that would cross to the next line', () => {
  const [first, second] = readTune('(C D) E (F | G A B c | (C D E) F | G A B c');
  expect(first.slurs).toEqual([[0, 1]]);
  expect(second.slurs).toEqual([[0, 2]]);
});

test('has four bars of every tune, in 4/4 or 3/4', () => {
  for (const { lines, time } of TUNES) {
    expect(lines.flatMap(({ bars }) => bars)).toHaveLength(4);
    expect([3, 4]).toContain(time[0]);
  }
});
