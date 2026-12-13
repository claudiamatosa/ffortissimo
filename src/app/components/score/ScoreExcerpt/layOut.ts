import { barStart } from '@/core/score/bars';
import { pitchAt, spell, staffPlace } from '@/core/score/spelling';
import { TICKS_PER_QUARTER, WHOLE } from '@/core/score/ticks';
import type { Score } from '@/core/score/types';

/** The bottom line of the staff, E4, as staffPlace counts. */
const BOTTOM_LINE = 30;
const MOST_BARS = 4;
/** More notes than this in a line are too close to tell apart. */
const MOST_NOTES = 16;

export interface DrawnNote {
  /** From 0 at the start of the line to 1 at the end. */
  x: number;
  /** Lines and spaces above the bottom line. */
  step: number;
  sign?: 'sharp' | 'flat' | 'natural';
  hollow: boolean;
  stem: boolean;
  flag: boolean;
  dotted: boolean;
}

export interface DrawnLine {
  notes: DrawnNote[];
  /** Where each bar line is, from 0 to 1. */
  bars: number[];
}

const SIGNS = { [-1]: 'flat', 0: 'natural', 1: 'sharp' } as const;
const isDotted = (length: number) => [1.5, 3, 0.75, 0.375].includes(length / TICKS_PER_QUARTER);

/**
 * Where the notes of a measure are, from 0 to 1. As in printed music, a note twice as long takes more room but not twice
 * as much, or short notes would touch the next ones.
 */
function placesIn(score: Score, notes: Score['notes'], measure: number): [start: number, x: number][] {
  const from = barStart(score, measure);
  const to = barStart(score, measure + 1);
  const starts = [...new Set(notes.map(({ start }) => start).filter((start) => start >= from && start < to))];
  const edges = [from, ...starts, to];
  const rooms = edges.slice(1).map((edge, i) => Math.sqrt(edge - edges[i]));
  const all = rooms.reduce((sum, room) => sum + room, 0);
  let x = 0;
  return starts.map((start, i) => {
    x += rooms[i] / all;
    return [start, x];
  });
}

/** The first lines of a score, for a small picture of it. */
export function layOut(score: Score, lines: number): DrawnLine[] {
  const { notes, key, measures } = score;
  if (!notes.length) return [];
  const drawn: DrawnLine[] = [];
  let measure = 0;
  while (measure < measures - 1 && barStart(score, measure + 1) <= notes[0].start) measure++;
  while (drawn.length < lines && measure < measures) {
    const from = barStart(score, measure);
    const within = (bars: number) => {
      const to = barStart(score, Math.min(measures, measure + bars));
      return notes.filter(({ start }) => start >= from && start < to);
    };
    let bars = Math.min(MOST_BARS, measures - measure);
    while (bars > 1 && within(bars).length > MOST_NOTES) bars--;
    const places = new Map(
      Array.from({ length: bars }, (_, i) => placesIn(score, notes, measure + i)).flatMap((bar, i) =>
        bar.map(([start, x]) => [start, (i + x) / bars] as const),
      ),
    );
    drawn.push({
      notes: within(bars).map(({ start, length, midi, alter }) => {
        const place = staffPlace(midi, key.fifths, alter);
        const spelt = spell(midi, key.fifths, alter).alter;
        return {
          x: places.get(start)!,
          step: place - BOTTOM_LINE,
          ...(spelt !== pitchAt(place, key.fifths).alter && { sign: SIGNS[spelt] }),
          hollow: length >= WHOLE / 2,
          stem: length < WHOLE,
          flag: length < TICKS_PER_QUARTER,
          dotted: isDotted(length),
        };
      }),
      bars: Array.from({ length: bars }, (_, i) => (i + 1) / bars),
    });
    measure += bars;
  }
  return drawn;
}
