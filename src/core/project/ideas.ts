import { withPiecesFrom } from '@/core/recording/pieces';
import { hasOwnKey } from '@/core/recording/take';
import { barStart, meterAt } from '@/core/score/bars';
import { fitMeter, setKey, withScoreFrom } from '@/core/score/edit';
import { moveMarks } from '@/core/score/marks';
import { marksIn, recordPage } from './history';
import { ideasIn, type KeptChange, type KeptMusic, keepFrom, withIdeas } from './kept';

export const addIdea =
  (kept: KeptMusic): KeptChange =>
  (history, score) =>
    recordPage(history, score, { ideas: withIdeas(history, [{ kept }]) });

/** Keeps some measures as an idea, and leaves them where they are. `until` is the first one that isn't kept. */
export const keepMeasures =
  (from: number, until: number): KeptChange =>
  (history, score) =>
    addIdea(keepFrom(history, score, from, until))(history, score);

/** Writes the last idea again, such as in another rhythm. It is not another step. */
export const rewriteIdea =
  (id: number, kept: KeptMusic): KeptChange =>
  (history, score) => {
    const ideas = ideasIn(history).map((idea) => (idea.id === id ? { ...idea, kept } : idea));
    return recordPage(history, score, { ideas, sameStep: true });
  };

export const renameIdea =
  (id: number, name: string): KeptChange =>
  (history, score) => {
    const ideas = ideasIn(history).map(({ name: before, ...idea }) => {
      const next = idea.id === id ? name : before;
      return next ? { ...idea, name: next } : idea;
    });
    return recordPage(history, score, { ideas });
  };

export const deleteIdea =
  (id: number): KeptChange =>
  (history, score) =>
    recordPage(history, score, { ideas: ideasIn(history).filter((idea) => idea.id !== id) });

/** Writes an idea into the score, in the place of as many measures as it has. It is kept, to be used again. */
export const putIdea =
  (id: number, measure: number): KeptChange =>
  (history, page) => {
    const idea = ideasIn(history).find((i) => i.id === id);
    if (!idea) return history;
    const { score: tune, pieces = [], marks = [] } = idea.kept;
    const music = fitMeter(tune, meterAt(page, measure));
    const score = hasOwnKey(page) ? page : setKey(page, music.key);
    const until = measure + music.measures;
    const rest = until < score.measures ? keepFrom(history, score, until) : undefined;
    const written = withScoreFrom(score, measure, music);
    const after = rest ? withScoreFrom(written, until, rest.score) : written;
    const [at, end] = [barStart(score, measure), barStart(after, until)];
    const around = withPiecesFrom(history?.present?.pieces ?? [], at, pieces);
    return recordPage(history, after, {
      pieces: rest ? withPiecesFrom(around, end, rest.pieces ?? []) : around,
      marks: [
        ...moveMarks(marksIn(history), (place) => (place < at || (rest && place >= end) ? place : undefined)),
        ...moveMarks(marks, (place) => place + at),
      ],
    });
  };
