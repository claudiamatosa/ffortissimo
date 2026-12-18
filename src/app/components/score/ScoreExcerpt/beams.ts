import type { DrawnNote } from './layOut';
import { yOf } from './staff';

/** Where a note falls, for joining it to its neighbours. Times are in crotchets from the start of its bar. */
export interface Timing {
  /** Which bar of the line, counted from 0. */
  bar: number;
  at: number;
  end: number;
  /** How long a beat is, in crotchets: 1 in 2/4, 3/4 and 4/4, 1.5 in 6/8, 9/8 and 12/8. */
  beat: number;
}

/** How long a beat is, in crotchets, in a time signature. */
export const beatOf = (beats: number, beatType: number) =>
  beatType >= 8 && beats % 3 === 0 ? 12 / beatType : Math.max(1, 4 / beatType);

/** The first and the last of each run of notes to join, counted on the line. */
export type Beam = [number, number];

/**
 * Joins quavers and shorter notes that are next to each other in the same beat, as printed music does. A rest between
 * them, a longer note or a new beat starts another run; a run of one note keeps its flag.
 */
export function beamsOf(notes: Pick<DrawnNote, 'flag'>[], timings: Timing[]): Beam[] {
  const beams: Beam[] = [];
  let from: number | undefined;
  const beatAt = (i: number) => `${timings[i].bar}:${Math.floor(timings[i].at / timings[i].beat + 1e-6)}`;
  const close = (last: number) => {
    if (from !== undefined && last > from) beams.push([from, last]);
    from = undefined;
  };
  notes.forEach((note, i) => {
    if (!note.flag) {
      close(i - 1);
      return;
    }
    const joins =
      from !== undefined && beatAt(i) === beatAt(i - 1) && Math.abs(timings[i - 1].end - timings[i].at) < 1e-6;
    if (!joins) {
      close(i - 1);
      from = i;
    }
  });
  close(notes.length - 1);
  return beams;
}

/** How thick a beam is, how far apart the beams of shorter notes are, and how long a broken beam is. */
const THICK = 3.5;
const APART = 6;
const STUB = 7;
/** The shortest stem, from the middle of the note to the beam, and how steep a beam may be. */
const SHORTEST = 22;
const STEEPEST = 0.12;

/**
 * Stems and beams for runs of joined notes, at their places in the picture. All the stems of a run point the same way,
 * up when the notes are mostly low, and end on one straight beam. Semiquavers have a second beam, and
 * demisemiquavers a third, or a short one where the note beside isn't as short.
 */
export function beamShapes(notes: DrawnNote[], beams: Beam[], xOf: (x: number) => number) {
  const stems: string[] = [];
  const shapes: string[] = [];
  for (const [first, last] of beams) {
    const run = notes.slice(first, last + 1);
    const up = run.reduce((sum, { step }) => sum + step, 0) / run.length < 4;
    const toward = up ? 1 : -1;
    const xs = run.map((note) => xOf(note.x) + (up ? 4.5 : -4.5));
    const ys = run.map(({ step }) => yOf(step));
    const ends = ys.map((y) => y - toward * 27);
    const slope = Math.max(-STEEPEST, Math.min(STEEPEST, (ends.at(-1)! - ends[0]) / Math.max(1, xs.at(-1)! - xs[0])));
    // The beam moves away from the notes until every stem is long enough.
    const along = (x: number) => ends[0] + slope * (x - xs[0]);
    const shift = Math.max(0, ...xs.map((x, i) => toward * (along(x) - (ys[i] - toward * SHORTEST))));
    const beamAt = (x: number, level = 0) => along(x) - toward * shift + toward * level * APART;
    xs.forEach((x, i) => {
      stems.push(`M${x} ${ys[i]}V${beamAt(x)}`);
    });
    const bar = (x1: number, x2: number, level: number) =>
      `M${x1} ${beamAt(x1, level)}L${x2} ${beamAt(x2, level)}` +
      `L${x2} ${beamAt(x2, level) + toward * THICK}L${x1} ${beamAt(x1, level) + toward * THICK}Z`;
    shapes.push(bar(xs[0], xs.at(-1)!, 0));
    const flagsOf = (i: number) => (run[i]?.flag ? 1 + (run[i].extraFlags ?? 0) : 0);
    for (let level = 1; level < 3; level++) {
      const short = (i: number) => flagsOf(i) > level;
      run.forEach((_, i) => {
        if (!short(i)) return;
        if (short(i + 1)) shapes.push(bar(xs[i], xs[i + 1], level));
        else if (!short(i - 1)) {
          const back = i > 0 ? -STUB : STUB;
          shapes.push(bar(Math.min(xs[i], xs[i] + back), Math.max(xs[i], xs[i] + back), level));
        }
      });
    }
  }
  return { stems: stems.join(''), beams: shapes.join('') };
}
