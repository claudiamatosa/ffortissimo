import { barStart } from '@/core/score/bars';
import { pitchAt, spell, staffPlace } from '@/core/score/spelling';
import { TICKS_PER_QUARTER, WHOLE } from '@/core/score/ticks';
import type { Score, WrittenNote } from '@/core/score/types';
import { startOf, WIDTH } from './staff';

/** The bottom line of the staff, E4, as staffPlace counts. */
const BOTTOM_LINE = 30;
const MOST_BARS = 4;
/** The least room for a note and the space after it, and for what can be around it, in the units of the picture. */
const NOTE = 16;
const DOT = 6;
const SIGN = 14;
/** Between a bar line and the note after it. */
const AFTER_BAR = 11;

export interface DrawnNote {
  /** From 0 at the start of the line to 1 at the end. */
  x: number;
  /** Lines and spaces above the bottom line. */
  step: number;
  sign?: 'sharp' | 'flat' | 'natural';
  hollow: boolean;
  stem: boolean;
  flag: boolean;
  /** Flags after the first: 1 for a semiquaver, 2 for a demisemiquaver. */
  extraFlags?: number;
  dotted: boolean;
}

export interface DrawnLine {
  notes: DrawnNote[];
  /** Where each bar line is, from 0 to 1. */
  bars: number[];
}

const SIGNS = { [-1]: 'flat', 0: 'natural', 1: 'sharp' } as const;
const isDotted = (length: number) => [1.5, 3, 0.75, 0.375].includes(length / TICKS_PER_QUARTER);

/** The first lines of a score, for a small picture of it. */
export function layOut(score: Score, lines: number): DrawnLine[] {
  const { notes, key, measures } = score;
  if (!notes.length) return [];
  const width = WIDTH - startOf(key.fifths);

  /** The notes of a measure, with the least room before each and the time until the next. */
  const measureAt = (measure: number) => {
    const from = barStart(score, measure);
    const to = barStart(score, measure + 1);
    const within = notes.filter(({ start }) => start >= from && start < to);
    return within.map((note, i) => {
      const drawn = draw(note, key.fifths);
      return {
        drawn,
        before: (i === 0 ? AFTER_BAR : 0) + (drawn.sign ? SIGN : 0),
        own: NOTE + (drawn.dotted ? DOT : 0),
        time: (within[i + 1]?.start ?? to) - note.start,
      };
    });
  };
  const needs = (bar: ReturnType<typeof measureAt>) =>
    bar.reduce((sum, { before, own }) => sum + before + own, 0) || NOTE;

  const drawn: DrawnLine[] = [];
  let measure = 0;
  while (measure < measures - 1 && barStart(score, measure + 1) <= notes[0].start) measure++;
  while (drawn.length < lines && measure < measures) {
    const bars = [measureAt(measure)];
    let needed = needs(bars[0]);
    while (bars.length < MOST_BARS && measure + bars.length < measures) {
      const next = measureAt(measure + bars.length);
      needed += needs(next);
      if (needed > width) {
        needed -= needs(next);
        break;
      }
      bars.push(next);
    }
    // What is left goes to longer notes, as in printed music: twice as long takes more room, but not twice as much.
    const shares = bars.flat().reduce((sum, { time }) => sum + Math.sqrt(time), 0) || 1;
    const spare = Math.max(0, width - needed) / shares;
    // One measure can have more notes than fit. Then they are closer, and still in the right order.
    const scale = Math.min(1, width / needed);
    let x = 0;
    const line: DrawnLine = { notes: [], bars: [] };
    for (const bar of bars) {
      for (const { drawn: note, before, own, time } of bar) {
        x += before * scale;
        line.notes.push({ ...note, x: x / width });
        x += own * scale + Math.sqrt(time) * spare;
      }
      if (!bar.length) x += NOTE;
      line.bars.push(Math.min(1, x / width));
    }
    line.bars[line.bars.length - 1] = 1;
    drawn.push(line);
    measure += bars.length;
  }
  return drawn;
}

function draw({ length, midi, alter }: WrittenNote, fifths: number): Omit<DrawnNote, 'x'> {
  const place = staffPlace(midi, fifths, alter);
  const spelt = spell(midi, fifths, alter).alter;
  return {
    step: place - BOTTOM_LINE,
    ...(spelt !== pitchAt(place, fifths).alter && { sign: SIGNS[spelt] }),
    hollow: length >= WHOLE / 2,
    stem: length < WHOLE,
    flag: length < TICKS_PER_QUARTER,
    dotted: isDotted(length),
  };
}
