import { beamsOf, beatOf, type Timing } from '@/app/components/score/ScoreExcerpt/beams';
import type { DrawnLine } from '@/app/components/score/ScoreExcerpt/layOut';
import { startOf, WIDTH } from '@/app/components/score/ScoreExcerpt/staff';

/**
 * Lines and spaces above the bottom line of the stave: capitals from middle C up, small letters an octave higher, and
 * small letters with ' an octave higher again.
 */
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
  "c'": 12,
  "d'": 13,
  "e'": 14,
  "f'": 15,
  "g'": 16,
  "a'": 17,
};

/** How long each mark after a letter makes a note, in crotchets, and how it looks. A letter alone is a crotchet. */
const LENGTHS: Record<string, { beats: number; hollow: boolean; stem: boolean; flags: number; dotted: boolean }> = {
  '': { beats: 1, hollow: false, stem: true, flags: 0, dotted: false },
  '/': { beats: 0.5, hollow: false, stem: true, flags: 1, dotted: false },
  '//': { beats: 0.25, hollow: false, stem: true, flags: 2, dotted: false },
  '///': { beats: 0.125, hollow: false, stem: true, flags: 3, dotted: false },
  '/.': { beats: 0.75, hollow: false, stem: true, flags: 1, dotted: true },
  '.': { beats: 1.5, hollow: false, stem: true, flags: 0, dotted: true },
  '-': { beats: 2, hollow: true, stem: true, flags: 0, dotted: false },
  '-.': { beats: 3, hollow: true, stem: true, flags: 0, dotted: true },
  '--': { beats: 4, hollow: true, stem: false, flags: 0, dotted: false },
};

/** The sign written before a letter: "^" for a sharp, "_" for a flat and "=" for a natural. */
const SIGNS = { '^': 'sharp', _: 'flat', '=': 'natural' } as const;

/** A line of a tune, and its slurs, from one note to another, counted from the first note of the line. */
export interface TuneLine extends DrawnLine {
  slurs: [number, number][];
}

/**
 * How wide a line of music is on a sheet, in the units of the picture of a line. Wider than a line elsewhere, so that the
 * music is drawn smaller on the same sheet.
 */
export const SHEET_WIDTH = 430;

/** Between one note and the next, whatever their lengths, in the units of the picture of a line. */
const GAP = 34;
/** After each bar line, before the first note, as a share of that gap. */
const BAR_START = 0.4;

type Note = Omit<DrawnLine['notes'][number], 'x'>;

/** The notes of each bar, and the slurs, from one note to another, counted through the whole tune. */
function readBars(written: string, beats: number, beatLength: number) {
  const slurs: [number, number][] = [];
  const timings: Timing[] = [];
  let count = 0;
  let from: number | undefined;
  const bars = written.split('|').map((text, index) => {
    const bar = text.trim().split(/\s+/);
    let beat = 0;
    const notes = bar.map((note): Note => {
      const [, opens, sign, name, mark, closes] = /^(\(?)([\^_=]?)([A-Ga-g](?:3|')?)([-./]*)(\)?)$/.exec(note) ?? [];
      const step = STEPS[name];
      const length = LENGTHS[mark];
      if (step === undefined || !length) throw new Error(`Not a note: ${note}`);
      if (opens) from = count;
      if (closes && from !== undefined) {
        slurs.push([from, count]);
        from = undefined;
      }
      count += 1;
      timings.push({ bar: index, at: beat, end: beat + length.beats, beat: beatLength });
      beat += length.beats;
      const { hollow, stem, flags, dotted } = length;
      return {
        step,
        hollow,
        stem,
        flag: flags > 0,
        dotted,
        ...(flags > 1 && { extraFlags: flags - 1 }),
        ...(sign && { sign: SIGNS[sign as keyof typeof SIGNS] }),
      };
    });
    if (beat !== beats) throw new Error(`A bar of ${beat} beats: ${bar.join(' ')}`);
    return notes;
  });
  return { bars, slurs, timings };
}

/**
 * Bars of a tune, written as letters, with bars split by "|": "/" after a letter for a quaver, "//" for a semiquaver,
 * "///" for a demisemiquaver, "/." for a dotted quaver, "." for a dotted crotchet, "-" for a minim, "-." for a dotted
 * minim and "--" for a semibreve. "^", "_" or "=" before a letter writes a sharp, a flat or a natural; otherwise sharps
 * and flats come from the key. "(" before a note starts a slur and ")" after one ends it. "C D E C | E F G-" is the
 * start of Frère Jacques. `beats` is how many crotchets a bar holds: 4 in 4/4, 3 in 3/4 and in 6/8, 2 in 2/4.
 *
 * Every note is the same distance from the next, so lines are never stretched: each line holds as many notes as fit,
 * and a bar that doesn't fit carries on at the start of the next. `starts` says where the notes begin on the first line
 * and on the others, after the clef, the key and the time signature, `width` how wide a line is, and `beat` how long a
 * beat is in crotchets, for joining quavers and shorter notes with beams. A slur that would cross from one line to the next is left out.
 */
export function readTune(
  written: string,
  beats = 4,
  starts: [number, number] = [30, 30],
  width = WIDTH,
  beat = 1,
): TuneLine[] {
  const { bars, slurs, timings } = readBars(written, beats, beat);
  const lines: { notes: DrawnLine['notes']; bars: number[]; room: number; at: number }[] = [];
  const newLine = () => {
    const line = {
      notes: [] as DrawnLine['notes'],
      bars: [] as number[],
      room: (width - starts[lines.length ? 1 : 0]) / GAP,
      at: BAR_START,
    };
    lines.push(line);
    return line;
  };
  let line = newLine();
  for (const bar of bars) {
    if (line.notes.length > 0) {
      line.at += BAR_START;
      if (line.at + 1 > line.room) line = newLine();
    }
    for (const note of bar) {
      if (line.at + 1 > line.room) line = newLine();
      line.notes.push({ ...note, x: (line.at + 0.5) / line.room });
      line.at += 1;
    }
    line.bars.push(line.at / line.room);
  }
  let first = 0;
  return lines.map(({ notes, bars: ends }) => {
    const last = first + notes.length - 1;
    const own = slurs.filter(([from, to]) => from >= first && to <= last);
    const drawn = {
      notes,
      bars: ends,
      beams: beamsOf(notes, timings.slice(first, last + 1)),
      slurs: own.map(([from, to]): [number, number] => [from - first, to - first]),
    };
    first = last + 1;
    return drawn;
  });
}

type Level = 'beginner' | 'intermediate' | 'advanced';

interface Written {
  level: Level;
  bars: string;
  fifths?: number;
  time?: [number, number];
}

/**
 * Music that is in the public domain, from first tunes to concertos and sonatas: the start of each, or a
 * passage, with the time signature as a score would have it. About three in ten are for beginners, three in ten intermediate and the rest
 * advanced. Five of them are on the sheets under the bar of the first page, without their names, so that more music
 * shows. The names are here to tell them apart. The bars from sonatas and concertos are copied from the Mutopia
 * editions; the scales and arpeggios are exercises.
 */
const WRITTEN: Record<string, Written> = {
  'Mary Had a Little Lamb': {
    level: 'beginner',
    bars: 'E D C D | E E E- | D D D- | E G G- | E D C D | E E E E | D D E D | C--',
  },
  'Frère Jacques': {
    level: 'beginner',
    bars: 'C D E C | C D E C | E F G- | E F G- | G/ A/ G/ F/ E C | G/ A/ G/ F/ E C | C G3 C- | C G3 C-',
  },
  'Twinkle, Twinkle, Little Star': {
    level: 'beginner',
    bars: 'C C G G | A A G- | F F E E | D D C- | G G F F | E E D- | G G F F | E E D-',
  },
  'Hot Cross Buns': { level: 'beginner', bars: 'E D C- | E D C- | C/ C/ C/ C/ D/ D/ D/ D/ | E D C-' },
  'Lightly Row': {
    level: 'beginner',
    bars: 'G E E- | F D D- | C D E F | G G G- | G E E- | F D D- | C E G G | C--',
  },
  'Ode to Joy': {
    level: 'beginner',
    bars: 'E E F G | G F E D | C C D E | E. D/ D- | E E F G | G F E D | C C D E | D. C/ C-',
  },
  'London Bridge': { level: 'beginner', bars: 'G A G F | E F G- | D E F- | E F G-' },
  'Au clair de la lune': { level: 'beginner', bars: 'C C C D | E- D- | C E D D | C- C-' },
  'Old MacDonald': {
    level: 'beginner',
    bars: 'G G G D | E E D- | B B A A | G-. D | G G G D | E E D- | B B A A | G--',
  },
  'Surprise Symphony': { level: 'beginner', bars: 'C C E E | G G E- | F F D D | B3 B3 G3-' },

  'Minuet in G': {
    level: 'intermediate',
    bars:
      'd (G/ A/ B/ c/) | d G G | e (c/ d/ e/ f/) | g G G | ' +
      'c (d/ c/ B/ A/) | B (c/ B/ A/ G/) | F (G/ A/ B/ G/) | A-.',
    fifths: 1,
    time: [3, 4],
  },
  'Canon in D': {
    level: 'intermediate',
    bars: 'f- e- | d- c- | B- A- | B- c- | f/ e/ d/ c/ B/ A/ B/ c/ | d/ c/ B/ A/ G/ F/ G/ E/',
    fifths: 2,
  },
  'Amazing Grace': { level: 'intermediate', bars: 'G- (B/ G/) | B- A | G- E | D- D', fifths: 1, time: [3, 4] },
  'Spring, from The Four Seasons': {
    level: 'intermediate',
    bars: 'G G G (F/ E/) | B-. (B/ A/) | G G G (F/ E/) | B-. (B/ A/)',
    fifths: 4,
  },
  'Morning Mood': {
    level: 'intermediate',
    bars: '(g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/ d/ e/) | (g/ e/ d/ c/) d',
    fifths: 4,
    time: [3, 4],
  },
  Greensleeves: { level: 'intermediate', bars: 'c- d | e. f/ e | d- B | G. A/ B', time: [3, 4] },
  'Largo, from the New World Symphony': {
    level: 'intermediate',
    bars: 'F. A/ A- | F. E/ D- | E F A F | E--',
    fifths: 2,
  },
  'Joy to the World': { level: 'intermediate', bars: 'd c/. B// | A. G/ | F E | D. A/', fifths: 2, time: [2, 4] },
  'Rieding, Concerto in B minor, bars 5 to 8': {
    level: 'intermediate',
    bars: '(f b) (f e) | (d c) (B F) | (G F/ G/) (B A/ G/) | (F. D/) B3-',
    fifths: 2,
  },
  'Handel, Sonata in A major, Allegro, bars 1 to 4': {
    level: 'intermediate',
    bars: 'a- e- | d c B/ c// d// e/ d/ | c/ A/ c/ d/ e/ A/ (a | a/) g/ g/ f// e// ^d/ B/ B/ B/',
    fifths: 3,
  },

  'Bach, Concerto in A minor, bars 29 to 32': {
    level: 'advanced',
    bars:
      "(c'// b// a//) g// f// (d// c// d//) | (b// a// g//) f// e// (c// B// c//) | " +
      '(a// g// f//) e// d// (B// A// B//) | (^g// a// g//) ^f// e// d// c// B//',
    time: [2, 4],
  },
  'Bach, Concerto in A minor, bars 35 to 38': {
    level: 'advanced',
    bars:
      'B// c// B// A// G// g// d// f// | (e// f// e//) d// c// B// A// G// | ' +
      'A// _B// A// G// F// f// c// e// | (d// e// d//) c// B// A// ^G// ^F//',
    time: [2, 4],
  },
  'Bach, Sonata in C minor, Siciliano, bars 5 to 8': {
    level: 'advanced',
    bars: 'f/. d// =B/ (_A/. G//) f/ | e/. f// d/ (c. | c/.) (d/// e/// f/ f/.) d// e/ | A-.',
    fifths: -3,
    time: [6, 8],
  },
  'Eccles, Sonata in G minor, Grave, bars 12 to 15': {
    level: 'advanced',
    bars:
      "b. g/ =e. e/ | a/ (g// ^f//) (g/. a//) (f/ B/) c'/ c'/ | " +
      "c'/ (b// a//) b/ c'/ (d'/. c'// b// a//) g// ^f// | (g// a//) g// a// a/. g// g-",
    fifths: -2,
  },
  'Handel, Sonata in A major, Allegro, bars 7 to 10': {
    level: 'advanced',
    bars:
      'G/ E/ A/ B// c// d/ F/ G/ d/ | (c/ a/) (A/ a/) (B/ =g/) (c/ g/) | ' +
      'f/ ^g// a// b/ a/ g/ e/ d/ c// B// | c/ d// c// B/ A/ G/ e/ e/ e/',
    fifths: 3,
  },
  'Mozart, Sonata in G major, K 379, Allegro, bars 68 to 71': {
    level: 'advanced',
    bars: '(g ^f/) (g/ g/ g/) | (g ^f/) (e/ e/ e/) | (e d/) (e/ e/ e/) | (e d/) (c/ c/ c/)',
    fifths: -2,
    time: [3, 4],
  },
  'Bach, Prelude from the Cello Suite in G major': {
    level: 'advanced',
    bars:
      'G3// D// B// A// B// D// B// D// G3// D// B// A// B// D// B// D// | ' +
      'G3// E// c// B// c// E// c// E// G3// E// c// B// c// E// c// E// | ' +
      'G3// F// c// B// c// F// c// F// G3// F// c// B// c// F// c// F// | ' +
      'G3// G// B// A// B// G// B// G// G3// G// B// A// B// G// B// G//',
    fifths: 1,
  },
  'Bach, Prelude in C major, from The Well-Tempered Clavier': {
    level: 'advanced',
    bars:
      'C// E// G// c// e// G// c// e// C// E// G// c// e// G// c// e// | ' +
      'C// D// A// d// f// A// d// f// C// D// A// d// f// A// d// f// | ' +
      'B3// D// G// d// f// G// d// f// B3// D// G// d// f// G// d// f// | ' +
      'C// E// G// c// e// G// c// e// C// E// G// c// e// G// c// e//',
  },
  'G major scale, three octaves': {
    level: 'advanced',
    bars:
      "G3/ A3/ B3/ C/ D/ E/ F/ G/ | A/ B/ c/ d/ e/ f/ g/ a/ | b/ c'/ d'/ e'/ f'/ g'/ f'/ e'/ | " +
      "d'/ c'/ b/ a/ g/ f/ e/ d/",
    fifths: 1,
  },
  'A major scale, three octaves': {
    level: 'advanced',
    bars:
      'A3// B3// C// D// E// F// G// A// | B// c// d// e// f// g// a// b// | ' +
      "c'// d'// e'// f'// g'// a'// g'// f'// | e'// d'// c'// b// a// g// f// e//",
    fifths: 3,
    time: [2, 4],
  },
  'Arpeggios of G and C major': {
    level: 'advanced',
    bars:
      "G3/ B3/ D/ G/ B/ d/ g/ b/ | d'/ g'/ d'/ b/ g/ d/ B/ G/ | C/ E/ G/ c/ e/ g/ c'/ e'/ | " +
      "g'/ e'/ c'/ g/ e/ c/ G/ E/",
    fifths: 1,
  },
  'Chromatic scale from G': {
    level: 'advanced',
    bars:
      'G3// ^G3// A3// ^A3// B3// C// ^C// D// | ^D// E// F// ^F// G// ^G// A// ^A// | ' +
      "B// c// ^c// d// ^d// e// f// ^f// | g// ^g// a// ^a// b// c'// ^c'// d'//",
    time: [2, 4],
  },
  'D major scale in thirds': {
    level: 'advanced',
    bars: "D/ F/ E/ G/ F/ A/ G/ B/ | A/ c/ B/ d/ c/ e/ d/ f/ | e/ g/ f/ a/ g/ b/ a/ c'/ | b/ d'/ c'/ e'/ d'-",
    fifths: 2,
  },
};

/** Lines a sheet shows: a tune with fewer bars than fill them is played again, as with a repeat. */
const SHOWN = 2;

export const TUNES = Object.entries(WRITTEN).map(
  ([name, { level, bars, fifths = 0, time = [4, 4] as [number, number] }]) => {
    const beats = (time[0] * 4) / time[1];
    const read = (written: string) =>
      readTune(written, beats, [startOf(fifths, true), startOf(fifths)], SHEET_WIDTH, beatOf(...time));
    let written = bars;
    while (read(written).length <= SHOWN) written = `${written} | ${bars}`;
    return { name, level, fifths, time, lines: read(written).slice(0, SHOWN) };
  },
);
