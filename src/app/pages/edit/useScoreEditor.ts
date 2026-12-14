import { useState } from 'react';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { totalLength } from '@/core/score/bars';
import {
  atPitch,
  dotted,
  type Edit,
  endSpanAt,
  measureOf,
  moveSpanEnd,
  moveSpanStart,
  moveTo,
  place,
  playLaterLike,
  remove,
  removeTuplet,
  setFinger,
  setLength,
  setLoudness,
  setPitch,
  setString,
  startSpanAt,
  startTriplet,
  toggleMark,
  toggleSign,
  toggleSpan,
  toggleTie,
  tupletAt,
} from '@/core/score/edit';
import { isNote, itemAt, itemsOf } from '@/core/score/items';
import { leavesRecording } from '@/core/score/performance';
import { isPlayable, pitchAt, shiftPitch, spell, staffPlace } from '@/core/score/spelling';
import { canPlayOn, isOpenNote } from '@/core/score/strings';
import { SIXTEENTH } from '@/core/score/ticks';
import type {
  Alter,
  Finger,
  Loudness,
  Mark,
  MeasureSign,
  ScoreItem,
  Span,
  ViolinString,
  WrittenNote,
} from '@/core/score/types';
import { useT } from '@/i18n/useT';

/** A note or rest that is being placed but is not in the score yet. */
export interface Draft {
  kind: 'note' | 'rest';
  start: number;
  length: number;
  /** Height on the staff, as in staffPlace. */
  place: number;
  /** Chosen accidental. Without one, the key decides. */
  alter?: Alter;
}

/** These end a measure without changing what comes next. */
const BAR_LINES: ReadonlySet<MeasureSign> = new Set<MeasureSign>(['double-bar', 'final-bar']);

export const MIDDLE_LINE = 4 * 7 + 6;

/** Keys move notes by an eighth, or by a sixteenth where the note needs it. */
export const stepFor = ({ start, length }: { start: number; length: number }) =>
  length % (2 * SIXTEENTH) || start % (2 * SIXTEENTH) ? SIXTEENTH : 2 * SIXTEENTH;

export function draftPitch({ place, alter }: Draft, fifths: number) {
  const inKey = pitchAt(place, fifths);
  return alter === undefined ? inKey : { midi: inKey.midi - inKey.alter + alter, alter };
}

/** Everything the panels, keyboard and dragging can do to the score. */
export function useScoreEditor() {
  const t = useT();
  const { changeScore, changeSettings, ...store } = useProjectStore();
  const { project, score } = useOpenProject();
  const follows = Boolean(project.settings.followScore);
  const { fifths } = score.key;
  const [position, setPosition] = useState<number>();
  /** Counts choices, so that choosing the same note again can be told apart from not choosing. */
  const [choices, setChoices] = useState(0);
  const [draft, setDraft] = useState<Draft>();
  /** The slur or hairpin whose ends are being changed, on the selected note. */
  const [opened, setOpened] = useState<Span>();
  /** A string chosen for the selected note is also for later ones of the same pitch. */
  const [laterToo, setLaterToo] = useState(false);
  const [message, setMessage] = useState<string>();
  /** The last change moved the score away from the recording. */
  const [offersBacking, setOffersBacking] = useState(false);
  const item = draft || position === undefined ? undefined : itemAt(score, position);
  const note = item && isNote(item) ? item : undefined;
  const span = opened && note?.spans?.[opened] !== undefined ? opened : undefined;
  /** The tuplet the selected item is in: its place and length stay as written. */
  const tuplet = item && tupletAt(score, item.start);

  /** What an edit cost the notes around it. */
  const cost = ({ removed, shortened }: Edit) => {
    if (removed && shortened) return t('message.removedAndShortened', { removed, shortened });
    if (removed) return t('message.removed', { count: removed });
    return shortened ? t('message.shortened', { count: shortened }) : undefined;
  };
  const apply = (edit: Edit, text?: string, leavesRecording = false, keeps?: Span) => {
    if (edit.score === score) return;
    changeScore(edit.score);
    setPosition(edit.at);
    setOpened(keeps);
    setMessage(text ?? cost(edit));
    setOffersBacking(leavesRecording && !follows);
  };
  const select = (next?: number) => {
    setPosition(next);
    setChoices((count) => count + 1);
    setOpened(undefined);
    setLaterToo(false);
    setMessage(undefined);
  };
  /** Plays later notes of the same pitch like this one, and says how many that changed. */
  const applyLater = (edit: Edit, before?: WrittenNote) => {
    const now = edit.score.notes.find((n) => n.start === edit.at)!;
    const later = playLaterLike(edit.score, now, before);
    const count = later.score.notes.filter((n, i) => n !== edit.score.notes[i]).length;
    apply(later, count ? t('message.laterToo', { count }) : undefined);
  };

  return {
    item,
    note,
    choices,
    span,
    tuplet,
    draft,
    message,
    offersBacking: Boolean(message) && offersBacking,
    /** Rearranges the recordings to match the score. */
    adjustBacking: () => {
      changeSettings({ followScore: true });
      setMessage(t('message.adjusted'));
      setOffersBacking(false);
    },
    select,

    /** Goes to the next or previous note or rest. */
    selectNext: (by: 1 | -1) => {
      const items = itemsOf(score);
      const now = item ? items.indexOf(items.find((i) => i.start === item.start)!) : by > 0 ? -1 : items.length;
      const next = items[now + by];
      if (next) select(next.start);
    },

    /** Moves the selected item by lines and spaces, and to another place in time. */
    move: (steps: number, start: number) => {
      if (!item) return;
      const pitch = note && steps ? shiftPitch(note, steps, fifths) : undefined;
      const moved: ScoreItem = note && pitch ? atPitch(note, pitch) : item;
      if (start !== item.start) apply(moveTo(score, moved, start));
      else if (note && pitch && pitch.midi !== note.midi) apply(setPitch(score, note, pitch));
    },
    moveInTime: (by: 1 | -1) => {
      if (!item) return;
      const edit = moveTo(score, item, item.start + by * stepFor(item));
      if (edit.at !== item.start) apply(edit);
    },

    /** Turns the tuplet of the selected item into plain notes, as long as they are drawn. */
    removeTuplet: () => {
      if (tuplet) apply(removeTuplet(score, tuplet));
    },
    /** Makes three out of the selected item, or one plain note after another out of a triplet. */
    toggleTriplet: () => {
      if (tuplet) apply(removeTuplet(score, tuplet));
      else if (item) apply(startTriplet(score, item), t('message.triplet'));
    },

    setLength: (length: number) => {
      if (draft) setDraft({ ...draft, length });
      else if (item && item.length !== length) apply(setLength(score, item, length));
    },
    toggleDot: () => {
      const length = dotted((draft ?? item)!.length);
      if (!length) return;
      if (draft) setDraft({ ...draft, length });
      else apply(setLength(score, item!, length));
    },
    setAccidental: (alter: Alter) => {
      if (draft) return setDraft({ ...draft, alter: draft.alter === alter ? undefined : alter });
      if (!note) return;
      const now = spell(note.midi, fifths, note.alter);
      const midi = note.midi - now.alter + alter;
      if (now.alter !== alter && isPlayable(midi)) apply(setPitch(score, note, { midi, alter }));
    },
    toggleTie: () => note && apply(toggleTie(score, note)),
    remove: () => note && apply(remove(score, note), t('message.deleted')),

    toggleMark: (mark: Mark) => {
      if (!item) return;
      const leaves = !item.marks?.includes(mark) && (mark === 'hold' || mark === 'break');
      apply(
        toggleMark(score, item, mark),
        leaves ? t(follows ? 'message.follows' : 'message.pause') : undefined,
        leaves,
      );
    },
    setFinger: (finger: Finger | undefined) => {
      if (!note || (finger === 0 && !isOpenNote(note.midi))) return;
      apply(setFinger(score, note, finger));
    },
    setString: (string: ViolinString | undefined) => {
      if (!note || (string && !canPlayOn(string, note.midi))) return;
      const edit = setString(score, note, string);
      if (laterToo) applyLater(edit, note);
      else apply(edit);
    },
    laterToo,
    changeLaterToo: (on: boolean) => {
      setLaterToo(on);
      if (on && note) applyLater({ score, at: note.start, removed: 0, shortened: 0 });
    },
    setLoudness: (loudness: Loudness) => {
      if (!note) return;
      const isNew = note.loudness !== loudness;
      const text = isNew ? t('message.loudness', { name: t(`symbol.${loudness}`) }) : undefined;
      apply(setLoudness(score, note, loudness), text);
    },
    toggleSpan: (span: Span) => {
      if (!note) return;
      const isNew = note.spans?.[span] === undefined;
      // A new one covers two notes, so its ends are shown to be moved.
      apply(toggleSpan(score, note, span), isNew ? t('message.span') : undefined, false, isNew ? span : undefined);
    },
    openSpan: setOpened,
    moveSpanStart: (span: Span, by: 1 | -1) =>
      note && apply(moveSpanStart(score, note, span, by), undefined, false, span),
    moveSpanEnd: (span: Span, by: 1 | -1) => note && apply(moveSpanEnd(score, note, span, by), undefined, false, span),
    startSpanAt: (span: Span, start: number) =>
      note && apply(startSpanAt(score, note, span, start), undefined, false, span),
    endSpanAt: (span: Span, start: number) =>
      note && apply(endSpanAt(score, note, span, start), undefined, false, span),

    toggleSign: (sign: MeasureSign) => {
      if (!item) return;
      const edit = toggleSign(score, item, sign);
      const isNew = edit.score.signs?.[measureOf(score, item)]?.includes(sign);
      const leaves = Boolean(isNew) && leavesRecording(edit.score) && !BAR_LINES.has(sign);
      apply(edit, leaves ? t(follows ? 'message.follows' : 'message.order') : undefined, leaves);
    },

    /** Starts placing notes or rests, until stopAdding. */
    startAdding: (kind: Draft['kind']) => {
      if (draft?.kind === kind) return;
      setMessage(undefined);
      setDraft({
        kind,
        start: draft?.start ?? item?.start ?? score.notes[0]?.start ?? 0,
        length: draft?.length ?? (item && dotted(item.length) ? item.length : 4 * SIXTEENTH),
        place: draft?.place ?? (note ? staffPlace(note.midi, fifths, note.alter) : MIDDLE_LINE),
      });
    },
    moveDraft: (to: Partial<Pick<Draft, 'start' | 'place'>>) => {
      if (!draft) return;
      const next = { ...draft, ...to };
      const total = totalLength(score);
      if (next.start < 0 || next.start >= total || !isPlayable(draftPitch(next, fifths).midi)) return;
      if (next.start !== draft.start || next.place !== draft.place) setDraft(next);
    },
    /** Writes the draft into the score and stays ready for another, which can start where this one ends. */
    addDraft: (moveOn = false) => {
      if (!draft) return;
      const { kind, start, length } = draft;
      const edit = place(score, kind === 'rest' ? { start, length } : { start, length, ...draftPitch(draft, fifths) });
      const next = start + length;
      if (moveOn && next < totalLength(score)) setDraft({ ...draft, start: next });
      apply(edit, cost(edit) ?? (kind === 'rest' ? t('message.restAdded') : undefined));
    },
    stopAdding: () => {
      setDraft(undefined);
      setMessage(undefined);
    },

    undo: () => {
      store.undo();
      setLaterToo(false);
      setMessage(undefined);
    },
    redo: () => {
      store.redo();
      setLaterToo(false);
      setMessage(undefined);
    },
  };
}

export type ScoreEditor = ReturnType<typeof useScoreEditor>;
