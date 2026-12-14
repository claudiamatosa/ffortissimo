import { piecesFrom, type VoicePiece, withinScore } from '@/core/recording/pieces';
import { barStart } from '@/core/score/bars';
import { scoreFrom, scoreUntil } from '@/core/score/edit';
import { moveMarks, type PencilMark } from '@/core/score/marks';
import type { Score } from '@/core/score/types';
import { marksIn, type ScoreHistory } from './history';

/** Music that is kept beside the score, with everything that belongs to it. Places count from its own beginning. */
export interface KeptMusic {
  score: Score;
  pieces?: VoicePiece[];
  marks?: PencilMark[];
}

/** A tune that is kept with a song and isn't in the score. */
export interface Idea {
  id: number;
  /** Chosen by someone. Without one, it is called by its number. */
  name?: string;
  kept: KeptMusic;
}

/** A change to the history of a song, as one step. `score` is the one that `history` gives. */
export type KeptChange = (history: ScoreHistory | undefined, score: Score) => ScoreHistory | undefined;

/** What is there from a measure on, up to another one or to the end. */
export function keepFrom(
  history: ScoreHistory | undefined,
  score: Score,
  measure: number,
  until = score.measures,
): KeptMusic {
  const [at, end] = [barStart(score, measure), barStart(score, until)];
  const music = scoreFrom(score, measure);
  const kept = until < score.measures ? scoreUntil(music, until - measure) : music;
  const pieces = withinScore(piecesFrom(history?.present?.pieces ?? [], at), kept);
  const isHere = (place: number) => place >= at && (place < end || until >= score.measures);
  const marks = moveMarks(marksIn(history), (place) => (isHere(place) ? place - at : undefined));
  return {
    score: kept,
    ...(pieces.length > 0 && { pieces }),
    // They get a number of their own once they are in the score.
    ...(marks.length > 0 && { marks: marks.map((mark) => ({ ...mark, id: 0 })) }),
  };
}

export const ideasIn = (history?: ScoreHistory) => history?.present?.ideas ?? [];

/** The number of the next one. */
export const nextIdea = (ideas: Idea[] = []) => Math.max(0, ...ideas.map((idea) => idea.id)) + 1;

/** The ideas of a song with others at the end, which get numbers. */
export function withIdeas(history: ScoreHistory | undefined, more: Omit<Idea, 'id'>[]): Idea[] {
  const ideas = ideasIn(history);
  const first = nextIdea(ideas);
  return [...ideas, ...more.map((idea, i) => ({ id: first + i, ...idea }))];
}
