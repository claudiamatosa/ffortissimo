import { measureAt } from './bars';
import type { Key, Movement, Score } from './types';

/** The movement a measure is in, or nothing before the first or in a score without movements. */
export const movementAt = ({ movements = [] }: Pick<Score, 'movements'>, measure: number): Movement | undefined =>
  movements.findLast((movement) => movement.measure <= measure);

/** The key a measure is written in: that of the last movement up to it that has one, or else that of the score. */
export const keyAt = ({ key, movements = [] }: Pick<Score, 'key' | 'movements'>, measure: number): Key =>
  movements.findLast((movement) => movement.measure <= measure && movement.key)?.key ?? key;

/** The key at a moment of the music, in ticks. */
export const keyAtTick = (score: Pick<Score, 'key' | 'movements' | 'meters' | 'measures'>, tick: number): Key =>
  score.movements?.length ? keyAt(score, measureAt(score, tick)) : score.key;

/** The measures of each movement, the last included. Measures before the first movement are a part of their own. */
export function movementRanges({ movements = [], measures }: Pick<Score, 'movements' | 'measures'>) {
  const starts = [...new Set([0, ...movements.map(({ measure }) => measure)])].filter((at) => at < measures);
  return starts.map((first, i) => ({ first, last: (starts[i + 1] ?? measures) - 1 }));
}
