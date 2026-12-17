import { barLength, barStart, clickLength, measureAt, meterAt, totalLength } from './bars';
import { endOf, itemsOf, soundingNotes } from './items';
import { playOrder } from './playOrder';
import { secondsAt, tickAt } from './rhythm';
import { SIXTEENTH, TICKS_PER_QUARTER } from './ticks';
import type { BeatGrid, Score, WrittenNote } from './types';
import { withViolin } from './violins';

/** A note as it sounds, in seconds. */
export interface TimedNote {
  start: number;
  end: number;
  midi: number;
  /** Under a slur with the note before, so it is played in the same bow, with no new start. */
  slurred?: boolean;
}

export interface Click {
  time: number;
  strong: boolean;
}

/** A stretch of the recording, and when it is heard. All in seconds. */
export interface Cut {
  from: number;
  to: number;
  at: number;
}

/** A score in the order and time it is played, ready for the violin, the clicks and the recordings. */
export interface Performance {
  /** Of the open violin. */
  notes: TimedNote[];
  /** Of the violin beside it, in a score with two. */
  other?: TimedNote[];
  clicks: Click[];
  cuts: Cut[];
  duration: number;
  /** The written position, in sixteenths, heard at a time. */
  writtenAt: (seconds: number) => number;
  /** When a written position is first heard. */
  timeOf: (position: number) => number;
}

/** A hold lasts as long again, up to two beats. A break is one beat of silence. */
const LONGEST_HOLD = 8 * SIXTEENTH;
const BREAK = 4 * SIXTEENTH;

interface Part extends Cut {
  /** Written positions. A pause stays where it is. */
  start: number;
  end: number;
  /** After a pause without silence, so a note that goes on in it is not played again. */
  goesOn?: boolean;
}

interface Pause {
  at: number;
  hold: number;
  silence: number;
}

/** Whether playing the score as written would leave the recording behind. */
export const leavesRecording = (score: Score) =>
  pausesOf(score).length > 0 || playOrder(score).some((measure, i) => measure !== i);

/** Plays the recording's way, straight through, unless the recording should follow the score. */
export function perform(score: Score, grid: BeatGrid, duration: number, followScore: boolean): Performance {
  const { parts, pauses, length } =
    followScore && leavesRecording(score)
      ? arrange(score, grid, duration)
      : { parts: [whole(grid, duration)], pauses: [], length: duration };

  const clicks: Click[] = [];
  // A score in the recording's own beat keeps the recording's clicks, as it always had. Others click per bar.
  const [first] = score.meters;
  const clicksFromGrid = score.meters.length === 1 && first.beatType === 4 && first.beats === grid.beatsPerBar;
  for (const part of parts) {
    const time = (position: number) => part.at + secondsAt(grid, position) - part.from;
    if (clicksFromGrid)
      grid.beats.forEach((second, beat) => {
        if (second >= part.from && second < part.to)
          clicks.push({ time: part.at + second - part.from, strong: beat % grid.beatsPerBar === 0 });
      });
    else clicks.push(...clicksIn(score, part).map((at) => ({ time: time(at.position), strong: at.strong })));
  }

  return {
    notes: play(score.notes, parts, pauses, grid),
    ...(score.other && { other: play(score.other.notes, parts, pauses, grid) }),
    clicks,
    cuts: parts.map(({ from, to, at }) => ({ from, to, at })),
    duration: length,
    writtenAt: (seconds) => {
      const part = parts.findLast((p) => p.at <= seconds) ?? parts[0];
      const position = tickAt(grid, part.from + seconds - part.at);
      // During a pause, stay on the note being held.
      return Math.min(position, part.end - 0.01);
    },
    timeOf: (position) => {
      const part = parts.find((p) => p.start <= position && position < p.end) ?? parts[0];
      return Math.max(0, part.at + secondsAt(grid, position) - part.from);
    },
  };
}

/** One line of notes as it sounds. */
function play(written: WrittenNote[], parts: Part[], pauses: Pause[], grid: BeatGrid) {
  const notes: TimedNote[] = [];
  const sounding = withGraces(soundingNotes(written));
  for (const [i, part] of parts.entries()) {
    // After a jump, the note before is another one, so grace notes there take their time from their own note.
    const isJump = parts[i - 1]?.end !== part.start;
    const time = (position: number) => part.at + secondsAt(grid, position) - part.from;
    for (const note of sounding) {
      const end = Math.min(endOf(note), part.end);
      if (end <= part.start || note.start >= part.end) continue;
      const held = end === part.end ? (pauses.find((p) => p.at === end)?.hold ?? 0) : 0;
      const until = time(end) + held;
      // The other violin held its note, and this one is longer.
      if (part.goesOn && note.start < part.start) {
        notes.at(-1)!.end = until;
        continue;
      }
      let from = Math.max(note.start, part.start);
      if (isJump && note.start === part.start && note.graces) {
        const each = Math.min(note.graces[0].length, note.length / 3 / note.graces.length);
        for (const grace of note.graces) {
          notes.push({
            start: time(from),
            end: time(from + each),
            midi: grace.midi,
            ...(grace.slurred && { slurred: true }),
          });
          from += each;
        }
      }
      // After a jump or a silence there is nothing to join to.
      const joins = note.slurred && notes.length > 0 && Math.abs(notes.at(-1)!.end - time(from)) < 0.001;
      notes.push({ start: time(from), end: until, midi: note.midi, ...(joins && { slurred: true }) });
    }
  }
  return notes;
}

const whole = (grid: BeatGrid, duration: number): Part => ({
  from: 0,
  to: duration,
  at: 0,
  start: tickAt(grid, 0),
  end: Infinity,
});

/** In both violins, as they would drift apart otherwise. Two at one time are one, as long as the longer. */
function pausesOf(score: Score): Pause[] {
  const beside = score.other ? itemsOf(withViolin(score, score.other.violin)) : [];
  const pauses = new Map<number, Pause>();
  for (const item of [...itemsOf(score), ...beside]) {
    const hold = item.marks?.includes('hold') ? Math.min(LONGEST_HOLD, item.length) : 0;
    const silence = item.marks?.includes('break') ? BREAK : 0;
    const at = endOf(item);
    const now = pauses.get(at);
    if (hold || silence)
      pauses.set(at, { at, hold: Math.max(hold, now?.hold ?? 0), silence: Math.max(silence, now?.silence ?? 0) });
  }
  return [...pauses.values()].sort((a, b) => a.at - b.at);
}

/** Lays stretches of the recording end to end, cutting at every jump and pause. */
function arrange(score: Score, grid: BeatGrid, duration: number) {
  const beat = 60 / grid.bpm / TICKS_PER_QUARTER;
  const pauses = pausesOf(score).map((p) => ({ at: p.at, hold: p.hold * beat, silence: p.silence * beat }));
  const order = playOrder(score);
  const parts: Part[] = [];
  let length = 0;
  const add = (start: number, end: number, from: number, to: number, goesOn = false) => {
    if (to <= from) return;
    parts.push({ start, end, from, to, at: length, ...(goesOn && { goesOn }) });
    length += to - from;
  };

  // Anything before the first measure is still heard once.
  if (order[0] === 0) add(tickAt(grid, 0), 0, 0, Math.max(0, secondsAt(grid, 0)));
  for (let i = 0; i < order.length; ) {
    let last = i;
    while (order[last + 1] === order[last] + 1) last++;
    const end = barStart(score, order[last] + 1);
    let start = barStart(score, order[i]);
    let goesOn = false;
    for (const pause of [...pauses.filter((p) => p.at > start && p.at <= end), undefined]) {
      const stop = pause?.at ?? end;
      add(start, stop, Math.max(0, secondsAt(grid, start)), Math.min(duration, secondsAt(grid, stop)), goesOn);
      if (pause) length += pause.hold + pause.silence;
      start = stop;
      goesOn = pause?.silence === 0;
    }
    i = last + 1;
  }
  // The recording may ring on after the last measure.
  const finish = totalLength(score);
  if (order.at(-1) === score.measures - 1) add(finish, Infinity, secondsAt(grid, finish), duration);
  return { parts, pauses, length };
}

/** The clicks of each bar a part of the score covers, from that bar's time signature. */
function clicksIn(score: Score, part: Part) {
  const clicks: { position: number; strong: boolean }[] = [];
  const end = Math.min(part.end, totalLength(score));
  if (end <= part.start) return clicks;
  for (let measure = measureAt(score, Math.max(0, part.start)); measure <= measureAt(score, end - 1); measure++) {
    const meter = meterAt(score, measure);
    const start = barStart(score, measure);
    for (let position = start; position < start + barLength(meter); position += clickLength(meter))
      if (position >= part.start && position < end) clicks.push({ position, strong: position === start });
  }
  return clicks;
}

/** A 32nd, in ticks: the time a grace note takes from the note before it. An acciaccatura takes half. */
const GRACE = 120;

interface Sound {
  start: number;
  length: number;
  midi: number;
  /** Under a slur with the sound before. */
  slurred?: boolean;
  /** The grace notes just before this one, for when the music jumps straight to it. */
  graces?: Sound[];
}

/** Notes as they sound, with grace notes just before their note, taking their time from the note before. */
function withGraces(notes: WrittenNote[]): Sound[] {
  const out: Sound[] = [];
  // The start of the last note under the slur that is open, if any.
  let slurUntil = -1;
  for (const note of notes) {
    const underSlur = note.start <= slurUntil;
    slurUntil = Math.max(slurUntil, note.spans?.slur ?? -1);
    // A slur from a grace note covers the grace notes after it, and the note they lead into.
    const graceSlur = (note.graces ?? []).findIndex(({ slur }) => slur);
    const graces = note.graces ?? [];
    let { start, length } = note;
    let leading: Sound[] | undefined;
    if (graces.length) {
      const before = out.at(-1);
      const touching = before && endOf(before) === note.start;
      const each = graces[0].slash ? GRACE / 2 : GRACE;
      const silence = note.start - (before ? endOf(before) : 0);
      // From the note before, or the silence before; with neither, as at the start, from the note itself.
      const fromNote = !touching && silence <= 0;
      const room = touching ? before.length / 3 : fromNote ? note.length / 3 : silence;
      const graceLength = Math.min(each, room / graces.length);
      const from = fromNote ? note.start : note.start - graceLength * graces.length;
      if (touching) before.length = from - before.start;
      const sounds = graces.map(({ midi }, i) => ({
        start: from + i * graceLength,
        length: graceLength,
        midi,
        ...(((underSlur && touching) || (graceSlur >= 0 && i > graceSlur)) && { slurred: true }),
      }));
      out.push(...sounds);
      if (!fromNote) leading = sounds;
      if (fromNote) {
        start += graceLength * graces.length;
        length -= graceLength * graces.length;
      }
    }
    out.push({
      start,
      length,
      midi: note.midi,
      ...((underSlur || graceSlur >= 0) && { slurred: true }),
      ...(leading && { graces: leading }),
    });
  }
  return out;
}
