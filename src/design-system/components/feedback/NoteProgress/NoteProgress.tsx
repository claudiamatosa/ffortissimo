import { cx } from '@/shared/cx';
import styles from './NoteProgress.module.css';

interface NoteProgressProps {
  /** What is on its way, such as "Opening your song…". */
  label: string;
}

/** The staff lines, a gap of 9 apart. */
const LINES = [22, 31, 40, 49, 58];
/** Where each head is, rising a line or a space at a time, and its stem on the right going up. */
const NOTES = [
  { x: 24, y: 58, open: true },
  { x: 62, y: 53.5 },
  { x: 100, y: 49 },
  { x: 128, y: 44.5 },
  { x: 168, y: 40 },
];
const STEM = 28;
const stemX = (x: number) => x + 5.6;

/**
 * Shows that something is on its way: a short tune on a staff turns gold one note after another. A half note, a
 * quarter with a down-bow, two slurred eighths and a quarter. Still when motion is reduced.
 */
export function NoteProgress({ label }: NoteProgressProps) {
  const [, bowed, first, second] = NOTES;
  return (
    <div className={styles.noteProgress} role="status">
      <svg className={styles.staff} viewBox="0 0 208 72" aria-hidden="true">
        {LINES.map((y) => (
          <line key={y} x1="0" x2="208" y1={y} y2={y} />
        ))}
        {NOTES.map(({ x, y, open }, i) => (
          <g key={x} data-note className={styles.note}>
            <line x1={stemX(x)} x2={stemX(x)} y1={y - 1.5} y2={y - STEM} />
            <ellipse
              className={cx(styles.head, open && styles.open)}
              cx={x}
              cy={y}
              rx="6.5"
              ry="4.6"
              transform={`rotate(-20 ${x} ${y})`}
            />
            {/* A down-bow over the second note. */}
            {i === 1 && (
              <>
                <path className={styles.mark} d={`M${bowed.x - 5} 15V8h11v7`} />
                <rect className={styles.beam} x={bowed.x - 5.75} y="7" width="12.5" height="3" />
              </>
            )}
            {/* The beam and slur of the two eighths, with the second of them. */}
            {i === 3 && (
              <>
                <polygon
                  className={styles.beam}
                  points={`${stemX(first.x) - 0.75},${first.y - STEM} ${stemX(second.x) + 0.75},${second.y - STEM} ${stemX(second.x) + 0.75},${second.y - STEM + 4} ${stemX(first.x) - 0.75},${first.y - STEM + 4}`}
                />
                <path
                  className={styles.mark}
                  d={`M${first.x - 2} ${first.y + 6}Q${(first.x + second.x) / 2} ${first.y + 14} ${second.x + 2} ${second.y + 6}`}
                />
              </>
            )}
          </g>
        ))}
      </svg>
      <p>{label}</p>
    </div>
  );
}
