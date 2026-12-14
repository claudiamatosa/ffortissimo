import { bottomOf } from '@/app/components/score/ScoreView/geometry';
import type { DrawnMeasure } from '@/app/components/score/ScoreView/useDrawnScore';
import styles from './EndingMark.module.css';

interface EndingMarkProps {
  /** Where the endings begin, in ticks. */
  at: number;
  name: string;
  measures: DrawnMeasure[];
}

/** Where the music stops being shared, with the name of the ending that is in the score. */
export function EndingMark({ at, name, measures }: EndingMarkProps) {
  const measure = measures.find((m) => m.start === at);
  if (!measure) return null;
  const { left, top, gap } = measure;
  return (
    <span
      className={styles.ending}
      data-testid="ending-mark"
      style={{ left, top: top - 5 * gap, height: bottomOf(measure) - top + 5 * gap }}
    >
      <strong translate="no">{name}</strong>
    </span>
  );
}
