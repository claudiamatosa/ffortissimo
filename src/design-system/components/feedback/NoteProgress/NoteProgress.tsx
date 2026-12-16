import styles from './NoteProgress.module.css';

interface NoteProgressProps {
  /** What is on its way, such as "Opening your song…". */
  label: string;
}

/** A rising scale, from the bottom line of the staff up a line and a space at a time. */
const NOTES = [50, 45.5, 41, 36.5, 32];

/** Shows that something is on its way: notes on a staff fill one after another. Still when motion is reduced. */
export function NoteProgress({ label }: NoteProgressProps) {
  return (
    <div className={styles.noteProgress} role="status">
      <svg className={styles.staff} viewBox="0 0 208 64" aria-hidden="true">
        {[14, 23, 32, 41, 50].map((y) => (
          <line key={y} x1="0" x2="208" y1={y} y2={y} />
        ))}
        {NOTES.map((y, i) => (
          <g key={y} data-note className={styles.note}>
            <line x1={34 + i * 38} x2={34 + i * 38} y1={y - 1.5} y2={y - 29} />
            <ellipse cx={28.5 + i * 38} cy={y} rx="6.5" ry="4.6" transform={`rotate(-20 ${28.5 + i * 38} ${y})`} />
          </g>
        ))}
      </svg>
      <p>{label}</p>
    </div>
  );
}
