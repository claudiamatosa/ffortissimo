import { expect, test } from 'vitest';
import { startOf } from '@/app/components/score/ScoreExcerpt/staff';
import { readTune, SHEET_WIDTH, TUNES } from './tunes';

test('keeps every note the same distance from the next, whatever its length', () => {
  const [line] = readTune('C C/ C/ C- | C-. C');
  const gaps = line.notes.slice(1).map(({ x }, i) => x - line.notes[i].x);
  // The gap over the bar line is a little wider, as it holds the bar line.
  expect(gaps[0]).toBeCloseTo(gaps[1]);
  expect(gaps[1]).toBeCloseTo(gaps[2]);
  expect(gaps[4]).toBeCloseTo(gaps[0]);
  expect(gaps[3]).toBeGreaterThan(gaps[0]);
});

test('fills each line with as many notes as fit, and carries the rest of a bar to the next', () => {
  const crotchets = readTune('C D E F | G A B c | C D E F | G A B c');
  expect(crotchets.map(({ bars }) => bars.length)).toEqual([2, 2]);
  const quavers = readTune('C/ D/ E/ F/ G/ A/ | C/ D/ E/ F/ G/ A/', 3);
  expect(quavers.map(({ notes }) => notes.length)).toEqual([8, 4]);
  // The second bar starts on the first line and ends on the second.
  expect(quavers.map(({ bars }) => bars.length)).toEqual([1, 1]);
  for (const { notes } of [...crotchets, ...quavers]) expect(notes.at(-1)?.x).toBeLessThan(1);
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

test('reads semiquavers, demisemiquavers, dotted quavers and semibreves', () => {
  const notes = readTune('C// C// C/ C/. C// C/// C/// C/ C C//').flatMap((line) => line.notes);
  expect(notes.map(({ flag, extraFlags = 0, dotted }) => (flag ? 1 + extraFlags : 0) + (dotted ? 0.5 : 0))).toEqual([
    2, 2, 1, 1.5, 2, 3, 3, 1, 0, 2,
  ]);
  const [whole] = readTune('C--');
  expect(whole.notes[0]).toMatchObject({ hollow: true, stem: false, flag: false });
});

test('reads sharps, flats and naturals, and the octave above the small letters', () => {
  const notes = readTune("^F _B =E c' | e' a' C D").flatMap((line) => line.notes);
  expect(notes.map(({ sign }) => sign)).toEqual([
    'sharp',
    'flat',
    'natural',
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
  ]);
  expect(notes.map(({ step }) => step)).toEqual([1, 4, 0, 12, 14, 17, -2, -1]);
});

test('keeps the notes of every tune the same distance apart', () => {
  const gaps = TUNES.map(
    ({ fifths, lines: [{ notes }] }) => (notes[1].x - notes[0].x) * (SHEET_WIDTH - startOf(fifths, true)),
  );
  for (const gap of gaps) expect(gap).toBeCloseTo(gaps[0]);
});

test('fills two lines of every sheet, in 4/4, 3/4, 2/4 or 6/8', () => {
  for (const { name, lines, time } of TUNES) {
    expect(lines, name).toHaveLength(2);
    // The last note is less than a gap from the end of the line.
    expect(lines[1].notes.at(-1)?.x, name).toBeGreaterThan(0.85);
    expect(['4/4', '3/4', '2/4', '6/8']).toContain(time.join('/'));
  }
});

test('joins quavers and shorter notes in the same beat with beams, but not across beats or bar lines', () => {
  const [line] = readTune('C/ D/ E/ F/ G// A// B// c// d', 4);
  expect(line.beams).toEqual([
    [0, 1],
    [2, 3],
    [4, 7],
  ]);
  const [compound] = readTune('C/ D/ E/ F/ G/ A/', 3, [30, 30], 360, 1.5);
  expect(compound.beams).toEqual([
    [0, 2],
    [3, 5],
  ]);
});

test('has about three tunes in ten for beginners, three in ten intermediate and the rest advanced', () => {
  const share = (level: string) => TUNES.filter((tune) => tune.level === level).length / TUNES.length;
  expect(share('beginner')).toBeCloseTo(0.3, 1);
  expect(share('intermediate')).toBeCloseTo(0.3, 1);
  expect(share('advanced')).toBeCloseTo(0.4, 1);
});
