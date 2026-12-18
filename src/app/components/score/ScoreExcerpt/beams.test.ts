import { expect, test } from 'vitest';
import { beamShapes, beamsOf, beatOf, type Timing } from './beams';
import type { DrawnNote } from './layOut';

const note = (step: number, flags = 1): DrawnNote => ({
  x: 0,
  step,
  hollow: false,
  stem: true,
  flag: flags > 0,
  ...(flags > 1 && { extraFlags: flags - 1 }),
  dotted: false,
});
const timing = (at: number, length = 0.5, bar = 0): Timing => ({ bar, at, end: at + length, beat: 1 });

test('counts a beat as a crotchet, or a dotted crotchet in 6/8, 9/8 and 12/8', () => {
  expect([beatOf(4, 4), beatOf(3, 4), beatOf(2, 2), beatOf(6, 8), beatOf(12, 8), beatOf(3, 8)]).toEqual([
    1, 1, 2, 1.5, 1.5, 1.5,
  ]);
});

test('starts another run after a rest, a crotchet or a bar line', () => {
  const notes = [note(2), note(3), note(4), note(5), note(2, 0), note(2), note(3), note(2)];
  const timings = [
    timing(0),
    timing(0.5),
    timing(1),
    // A rest of a quaver before this one.
    timing(2),
    timing(2.5, 1),
    timing(3.5),
    timing(0, 0.5, 1),
    timing(0.5, 0.5, 1),
  ];
  expect(beamsOf(notes, timings)).toEqual([
    [0, 1],
    [6, 7],
  ]);
});

test('draws one stem for each note and a second beam between semiquavers', () => {
  const notes = [note(2, 2), note(3, 2), note(4, 2), note(5, 2)].map((each, i) => ({ ...each, x: i / 4 }));
  const { stems, beams } = beamShapes(notes, [[0, 3]], (x) => x * 100);
  expect(stems.match(/M/g)).toHaveLength(4);
  // The main beam, and the second one from each note to the next.
  expect(beams.match(/Z/g)).toHaveLength(1 + 3);
});

test('gives a lone semiquaver among quavers a short beam of its own', () => {
  const notes = [note(2), note(3, 2)].map((each, i) => ({ ...each, x: i / 2 }));
  const { beams } = beamShapes(notes, [[0, 1]], (x) => x * 100);
  expect(beams.match(/Z/g)).toHaveLength(2);
});

test('points the stems of a run of high notes down, below the notes', () => {
  const notes = [note(9), note(10)].map((each, i) => ({ ...each, x: i / 2 }));
  const { stems } = beamShapes(notes, [[0, 1]], (x) => x * 100);
  const [, y, end] = /M[\d.]+ ([\d.-]+)V([\d.-]+)/.exec(stems) ?? [];
  expect(Number(end)).toBeGreaterThan(Number(y));
});
