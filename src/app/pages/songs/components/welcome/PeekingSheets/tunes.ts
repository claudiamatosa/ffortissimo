import type { DrawnLine } from '@/app/components/score/ScoreExcerpt/layOut';
import { startOf, WIDTH } from '@/app/components/score/ScoreExcerpt/staff';

/** Lines and spaces above the bottom line of the stave: capitals from middle C up, small letters an octave higher. */
const STEPS: Record<string, number> = {
  G3: -5,
  A3: -4,
  B3: -3,
  C: -2,
  D: -1,
  E: 0,
  F: 1,
  G: 2,
  A: 3,
  B: 4,
  c: 5,
  d: 6,
  e: 7,
  f: 8,
  g: 9,
  a: 10,
  b: 11,
};

/** How long each mark after a letter makes a note, in crotchets. A letter alone is a crotchet. */
const LENGTHS: Record<string, { beats: number; hollow: boolean; flag: boolean; dotted: boolean }> = {
  '': { beats: 1, hollow: false, flag: false, dotted: false },
  '/': { beats: 0.5, hollow: false, flag: true, dotted: false },
  '.': { beats: 1.5, hollow: false, flag: false, dotted: true },
  '-': { beats: 2, hollow: true, flag: false, dotted: false },
  '-.': { beats: 3, hollow: true, flag: false, dotted: true },
};

/** A line of a tune, and its slurs, from one note to another, counted from the first note of the line. */
export interface TuneLine extends DrawnLine {
  slurs: [number, number][];
}

/** Between one note and the next, whatever their lengths, in the units of the picture of a line. */
const GAP = 37;
/** After each bar line, before the first note, as a share of that gap. */
const BAR_START = 0.4;

type Note = Omit<DrawnLine['notes'][number], 'x'>;

/** The notes of each bar, and the slurs, from one note to another, counted through the whole tune. */
function readBars(written: string, beats: number) {
  const slurs: [number, number][] = [];
  let count = 0;
  let from: number | undefined;
  const bars = written.split('|').map((text) => {
    const bar = text.trim().split(/\s+/);
    let beat = 0;
    const notes = bar.map((note): Note => {
      const [, opens, name, mark, closes] = /^(\(?)([A-Ga-g]3?)([-./]*)(\)?)$/.exec(note) ?? [];
      const step = STEPS[name];
      const length = LENGTHS[mark];
      if (step === undefined || !length) throw new Error(`Not a note: ${note}`);
      if (opens) from = count;
      if (closes && from !== undefined) {
        slurs.push([from, count]);
        from = undefined;
      }
      count += 1;
      beat += length.beats;
      const { hollow, flag, dotted } = length;
      return { step, hollow, stem: true, flag, dotted };
    });
    if (beat !== beats) throw new Error(`A bar of ${beat} beats: ${bar.join(' ')}`);
    return notes;
  });
  return { bars, slurs };
}

/**
 * Bars of a tune, written as letters, with bars split by "|": "/" after a letter for a quaver, "." for a dotted
 * crotchet, "-" for a minim and "-." for a dotted minim. "(" before a note starts a slur and ")" after one ends it.
 * "C D E C | E F G-" is the start of Frère Jacques. Sharps and flats come from the key. `beats` is how many crotchets
 * a bar holds: 4 in 4/4, 3 in 3/4.
 *
 * Every note is the same distance from the next, so lines are never stretched: the bars that fit go on a line, and the
 * rest on the next. `starts` says where the notes begin on the first line and on the others, after the clef, the key
 * and the time signature. A slur that would cross from one line to the next is left out.
 */
export function readTune(written: string, beats = 4, starts: [number, number] = [30, 30]): TuneLine[] {
  const { bars, slurs } = readBars(written, beats);
  const roomOf = (bar: Note[]) => BAR_START + bar.length;
  const roomOn = (line: number) => (WIDTH - starts[line ? 1 : 0]) / GAP;
  const lines: Note[][][] = [];
  for (const bar of bars) {
    const line = lines.at(-1);
    const used = line?.reduce((sum, each) => sum + roomOf(each), 0) ?? 0;
    if (line && used + roomOf(bar) <= roomOn(lines.length - 1)) line.push(bar);
    else lines.push([bar]);
  }
  let first = 0;
  return lines.map((line, i) => {
    const room = roomOn(i);
    let at = 0;
    const notes: DrawnLine['notes'] = [];
    const ends: number[] = [];
    for (const bar of line) {
      at += BAR_START;
      for (const note of bar) {
        notes.push({ ...note, x: (at + 0.5) / room });
        at += 1;
      }
      ends.push(at / room);
    }
    const last = first + notes.length - 1;
    const own = slurs.filter(([from, to]) => from >= first && to <= last);
    const drawn = { notes, bars: ends, slurs: own.map(([from, to]): [number, number] => [from - first, to - first]) };
    first = last + 1;
    return drawn;
  });
}

/**
 * Tunes that are in the public domain, from first pieces to more advanced ones: the first four bars of each, with the
 * time signature as a score would have it. Five of them are on the sheets under the bar of the first page, without their names,
 * so that more music shows. The names are here to tell them apart.
 */
const WRITTEN: Record<string, { bars: string; fifths?: number; beats?: number }> = {
  'Mary Had a Little Lamb': { bars: 'E D C D | E E E- | D D D- | E G G-' },
  'Frère Jacques': { bars: 'C D E C | C D E C | E F G- | E F G-' },
  'Twinkle, Twinkle, Little Star': { bars: 'C C G G | A A G- | F F E E | D D C-' },
  'Hot Cross Buns': { bars: 'E D C- | E D C- | C C D D | E D C-' },
  'Lightly Row': { bars: 'G E E- | F D D- | C D E F | G G G-' },
  'Ode to Joy': { bars: 'E E F G | G F E D | C C D E | E D D-' },
  'London Bridge': { bars: 'G A G F | E F G- | D E F- | E F G-' },
  'Au clair de la lune': { bars: 'C C C D | E- D- | C E D D | C- C-' },
  'Old MacDonald': { bars: 'G G G D | E E D- | B B A A | G- G-' },
  // Further on: quavers, slurs, dotted notes, other keys and 3/4.
  'Minuet in G': { bars: 'd (G/ A/ B/ c/) | d G G | e (c/ d/ e/ f/) | g G G', fifths: 1, beats: 3 },
  'Canon in D': { bars: 'f- e- | d- c- | B- A- | B- c-', fifths: 2 },
  'Surprise Symphony': { bars: 'C C E E | G G E- | F F D D | B3 B3 G3-' },
  'Amazing Grace': { bars: 'G- (B/ G/) | B- A | G- E | D- D', fifths: 1, beats: 3 },
  'Spring, from The Four Seasons': {
    bars: 'G G G (F/ E/) | B-. (B/ A/) | G G G (F/ E/) | B-. (B/ A/)',
    fifths: 4,
  },
  'Morning Mood': {
    bars: '(g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/) d',
    fifths: 4,
    beats: 3,
  },
};

export const TUNES = Object.entries(WRITTEN).map(([name, { bars, fifths = 0, beats = 4 }]) => ({
  name,
  fifths,
  time: [beats, 4] as [number, number],
  lines: readTune(bars, beats, [startOf(fifths, true), startOf(fifths)]),
}));
