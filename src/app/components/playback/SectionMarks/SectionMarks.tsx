import { bottomOf } from '@/app/components/score/ScoreView/geometry';
import type { DrawnMeasure } from '@/app/components/score/ScoreView/useDrawnScore';
import styles from './SectionMarks.module.css';

/** How far the band reaches above and below the staff, in staff line gaps. */
const MARGIN = 1;

interface SectionMarksProps {
  /** Written positions where the section starts and ends, in ticks. */
  from: number;
  to: number;
  measures: DrawnMeasure[];
}

/** A band behind the measures that are played on repeat. */
export function SectionMarks({ from, to, measures }: SectionMarksProps) {
  return measures
    .filter((measure) => measure.start < to && measure.end > from)
    .map((measure) => ({ ...measure, bottom: bottomOf(measure) }))
    .map(({ start, left, right, top, gap, bottom }) => (
      <span
        key={start}
        className={styles.sectionMark}
        data-testid="section-mark"
        style={{ left, width: right - left, top: top - MARGIN * gap, height: bottom - top + 2 * MARGIN * gap }}
      />
    ));
}
