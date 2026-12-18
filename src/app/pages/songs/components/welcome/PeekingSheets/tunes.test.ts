import { expect, test } from 'vitest';
import { startOf, WIDTH } from '@/app/components/score/ScoreExcerpt/staff';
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
  const [line] = readTune('C// C// C/ C/. C// C/// C/// C/ C C//');
  expect(
    line.notes.map(({ flag, extraFlags = 0, dotted }) => (flag ? 1 + extraFlags : 0) + (dotted ? 0.5 : 0)),
  ).toEqual([2, 2, 1, 1.5, 2, 3, 3, 1, 0, 2]);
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

test('brings the notes of a tune closer, all by the same amount, when a bar is too full for a line', () => {
  const [roomy] = readTune('C D E F');
  const [full] = readTune('C// D// E// F// C// D// E// F// C// D// E// F// C// D// E// F//');
  const gapOf = ({ notes }: { notes: { x: number }[] }) => notes[1].x - notes[0].x;
  expect(gapOf(full)).toBeLessThan(gapOf(roomy));
  expect(full.bars[0]).toBeLessThanOrEqual(1);
  expect(full.notes[15].x - full.notes[14].x).toBeCloseTo(gapOf(full));
});

test('ends the first line of every tune on a bar line, so that the line is full to the end', () => {
  for (const { name, lines } of TUNES) expect(lines[0].bars.at(-1), name).toBeCloseTo(1);
});

test('keeps the notes of every tune for beginners near the usual distance apart', () => {
  for (const { name, level, fifths, lines } of TUNES) {
    if (level !== 'beginner') continue;
    const [first, second] = lines[0].notes;
    const gap = (second.x - first.x) * (WIDTH - startOf(fifths, true));
    expect(gap, name).toBeGreaterThan(25);
    expect(gap, name).toBeLessThan(50);
  }
});

test('has four bars of every tune, in 4/4, 3/4, 2/4 or 6/8', () => {
  for (const { lines, time } of TUNES) {
    expect(lines.flatMap(({ bars }) => bars)).toHaveLength(4);
    expect(['4/4', '3/4', '2/4', '6/8']).toContain(time.join('/'));
  }
});

test('has about three tunes in ten for beginners, three in ten intermediate and the rest advanced', () => {
  const share = (level: string) => TUNES.filter((tune) => tune.level === level).length / TUNES.length;
  expect(share('beginner')).toBeCloseTo(0.3, 1);
  expect(share('intermediate')).toBeCloseTo(0.3, 1);
  expect(share('advanced')).toBeCloseTo(0.4, 1);
});
