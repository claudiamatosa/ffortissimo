import { ExcerptLine } from '@/app/components/score/ExcerptLine/ExcerptLine';
import { LINE } from '@/app/components/score/ScoreExcerpt/staff';
import styles from './BlankScore.module.css';

/** Wider than the small pictures of songs, so the lines look like those of a score. */
const WIDTH = 760;
const LINES = [0, 1, 2];
const EMPTY = { notes: [], bars: [1] };

/** The page that the score will be on. Its lines fill with ink, one after another, as the work goes on. */
export function BlankScore({ title, percent }: { title: string; percent: number }) {
  const inked = (percent / 100) * LINES.length;
  return (
    <div className={styles.blank} aria-hidden="true">
      <p translate="no">{title}</p>
      {LINES.map((line) => (
        <svg key={line} viewBox={`0 0 ${WIDTH} ${LINE}`} aria-hidden="true">
          <g className={styles.pale}>
            <ExcerptLine line={EMPTY} fifths={0} top={0} width={WIDTH} />
          </g>
          <g style={{ clipPath: `inset(-20% ${100 - 100 * Math.min(1, Math.max(0, inked - line))}% -20% 0)` }}>
            <ExcerptLine line={EMPTY} fifths={0} top={0} width={WIDTH} />
          </g>
        </svg>
      ))}
    </div>
  );
}
