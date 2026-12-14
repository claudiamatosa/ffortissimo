import { barLength, barStart, measureAt, meterAt, totalLength } from '@/core/score/bars';
import { addMeasure, type Edit, place, setKey } from '@/core/score/edit';
import { writeRhythm } from '@/core/score/rhythm';
import { findKey, violinRange } from '@/core/score/score';
import { SIXTEENTH } from '@/core/score/ticks';
import type { Score, SungNote } from '@/core/score/types';

/** One recording in a song that is written here. The sound itself is kept apart, under the same name. */
export interface Take {
  id: string;
  /** Where in the score it begins, in ticks. */
  start: number;
  /** The tempo of the clicks, in quarter notes a minute. */
  bpm: number;
  /** How much of the sound is before the first beat, in seconds. */
  lead: number;
  /** What was heard, in seconds from the first beat. */
  notes: SungNote[];
}

/** Simple rhythms, or close to how it was sung. */
export type TakeStyle = 'easy' | 'sung';
const LEVELS = { easy: 'Beginner', sung: 'Expert' } as const;

/** The highest note a tune is moved to as a whole: C6, which is still close to first position. */
const HIGHEST = 84;

/** An empty page in C major gets its key from what is sung. Any other was chosen. */
export const hasOwnKey = ({ notes, key }: Pick<Score, 'notes' | 'key'>) =>
  notes.length > 0 || key.fifths !== 0 || key.minor;

/**
 * Writes a recording into the score. It takes the place of what was in its measures, up to the last one it has a note
 * in, and the score gets as many measures as it needs. `canGrow` says whether there can be one more.
 */
export function writeTake(
  score: Score,
  { start, bpm, notes }: Pick<Take, 'start' | 'bpm' | 'notes'>,
  style: TakeStyle,
  canGrow: (score: Score) => boolean,
): Edit {
  if (!notes.length) return { score, at: start, removed: 0, shortened: 0 };
  const beats = Math.ceil((notes.at(-1)!.end * bpm) / 60) + 2;
  const grid = { beats: Array.from({ length: beats }, (_, i) => (i * 60) / bpm), beatsPerBar: 4, bpm };
  const rhythm = writeRhythm(notes, grid, LEVELS[style]);
  const toViolin = violinRange(
    rhythm.map((n) => n.midi),
    HIGHEST,
  );
  const written = rhythm.map((n) => ({
    start: start + n.start * SIXTEENTH,
    length: n.length * SIXTEENTH,
    midi: toViolin(n.midi),
  }));
  const last = written.at(-1)!;

  let next = hasOwnKey(score) ? score : setKey(score, findKey(notes));
  while (totalLength(next) <= last.start + last.length && canGrow(next)) next = addMeasure(next).score;
  const end = totalLength(next);
  const measure = measureAt(next, Math.min(end, last.start + last.length) - 1);
  const until = barStart(next, measure) + barLength(meterAt(next, measure));
  // One long rest takes everything out, and the notes are written over it.
  const cleared = place(next, { start, length: until - start });
  const { removed, shortened } = cleared;
  next = written.reduce((now, note) => (note.start < end ? place(now, note).score : now), cleared.score);
  return {
    score: { ...next, rests: (next.rests ?? []).filter((r) => r.start < start || r.start >= until) },
    at: start,
    removed,
    shortened,
  };
}
