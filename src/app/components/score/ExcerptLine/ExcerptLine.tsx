import { ExcerptNote } from '@/app/components/score/ExcerptNote/ExcerptNote';
import { ExcerptSign } from '@/app/components/score/ExcerptSign/ExcerptSign';
import { beamShapes } from '@/app/components/score/ScoreExcerpt/beams';
import type { DrawnLine } from '@/app/components/score/ScoreExcerpt/layOut';
import { SIGN_WIDTH, startOf, TIME_WIDTH, WIDTH, yOf } from '@/app/components/score/ScoreExcerpt/staff';
import styles from './ExcerptLine.module.css';

const CLEF =
  'M10.4 21C10.1 19.7 9.8 18.3 9.5 16.9 9.3 15.5 9.2 14.1 9.2 12.7 9.2 11.5 9.2 10.3 9.4 9.2 9.6 8.1 9.8 7.1 10.1 6.2 10.5 5.1 10.9 4.2 11.5 3.2 12 2.3 12.6 1.5 13.2.9 13.9.3 14.4 0 14.9 0 15.5 0 16.4 1.1 17.5 3.4 18 4.5 18.5 5.7 18.7 7 19 8.3 19.1 9.8 19.1 11.3 19.1 13.1 18.9 15 18.4 16.9 17.9 18.7 17.1 20.4 16.2 22.1 15.2 23.7 14.1 25.1 12.7 26.4L14.1 33C14.5 33 14.8 32.9 15.1 32.9 15.3 32.9 15.5 32.9 15.7 32.9 17.3 32.9 18.7 33.3 20 34.2 21.2 35.1 22.2 36.3 23 37.8 23.7 39.3 24.1 40.9 24.1 42.7 24.1 44.7 23.6 46.5 22.5 48.1 21.5 49.7 20 50.9 17.9 51.7 18 52.1 18.4 54 19 57.3 19.2 58.1 19.3 58.7 19.4 59.2 19.5 59.6 19.5 60 19.5 60.4 19.6 60.7 19.6 61.1 19.6 61.6 19.6 62.9 19.3 64.1 18.6 65.1 18 66.1 17.1 67 16 67.5 14.9 68.1 13.7 68.4 12.4 68.4 11 68.4 9.8 68.1 8.7 67.6 7.7 67.1 6.8 66.4 6.2 65.5 5.6 64.6 5.3 63.5 5.3 62.4 5.3 61.1 5.7 60 6.4 59.2 7.1 58.4 8.1 57.9 9.4 57.9 10.5 57.9 11.4 58.3 12 59.1 12.8 59.9 13.1 60.9 13.1 62 13.1 63 12.8 63.8 12.1 64.5 11.5 65.2 10.6 65.6 9.6 65.6H9.2C9.8 66.6 10.9 67.1 12.4 67.1 14.2 67.1 15.6 66.5 16.7 65.3 17.7 64.1 18.2 62.6 18.2 60.8 18.2 60.3 18.2 59.7 18 59 17.9 58.2 17.8 57.3 17.5 56.3 17.2 55.2 17 54.4 16.9 53.7 16.7 53 16.6 52.5 16.6 52.2 15.7 52.5 14.6 52.6 13.4 52.6 11.2 52.6 9 51.9 6.8 50.6 4.7 49.3 3 47.6 1.8 45.4.6 43.3 0 40.9 0 38.4 0 36.1.5 33.8 1.6 31.8 2.7 29.7 4 27.8 5.6 26 7.2 24.3 8.8 22.6 10.4 21ZM11.5 20.1C12.1 19.7 12.7 19.2 13.4 18.3 14.1 17.5 14.8 16.5 15.4 15.4 16 14.3 16.5 13.2 16.9 12 17.3 10.9 17.5 9.9 17.5 9 17.5 8.1 17.4 7.3 17.1 6.8 16.8 6.2 16.3 5.9 15.6 5.9 15 5.9 14.3 6.2 13.7 6.8 13.2 7.4 12.6 8.1 12.2 9.1 11.7 10.1 11.4 11.1 11.1 12.3 10.8 13.5 10.7 14.7 10.7 16 10.7 16.8 10.8 17.6 10.9 18.2 11.1 18.9 11.3 19.5 11.5 20.1ZM13.7 37.7C13 37.9 12.4 38.2 11.7 38.7 11.1 39.2 10.6 39.9 10.2 40.6 9.8 41.3 9.6 42.1 9.6 42.9 9.6 43.5 9.8 44.2 10.1 44.9 10.5 45.6 10.9 46.2 11.4 46.6 11.8 46.9 12.1 47.2 12.4 47.3 12.8 47.5 13 47.7 13 47.8 13 47.9 12.9 48 12.6 48.1 11.6 47.8 10.7 47.4 9.9 46.7 9.1 46.1 8.5 45.3 8 44.3 7.6 43.4 7.3 42.4 7.3 41.3 7.3 40.2 7.6 39.1 8 38.1 8.5 37 9.1 36.1 10 35.2 10.8 34.4 11.7 33.8 12.8 33.3L11.7 27.4C8.6 29.8 6.3 32.3 4.9 34.7 3.5 37 2.8 39.4 2.8 41.7 2.8 43.5 3.2 45 4.1 46.5 5 48 6.2 49.2 7.8 50.1 9.3 51 11.1 51.5 13 51.5 13.6 51.5 14.1 51.4 14.6 51.3 15.2 51.2 15.7 51.1 16.3 50.9L13.7 37.7ZM17.6 50.5C20.2 49.4 21.4 47.1 21.4 43.7 21.4 42.6 21.2 41.6 20.6 40.6 20 39.7 19.2 38.9 18.2 38.4 17.3 37.8 16.2 37.6 15 37.6L17.6 50.5Z';
/** Lines and spaces above the bottom line, in the order that signs join a key. */
const SHARPS = [8, 5, 9, 6, 3, 7, 4];
const FLATS = [4, 7, 3, 6, 2, 5, 1];
const STAFF = [0, 2, 4, 6, 8];

interface ExcerptLineProps {
  line: DrawnLine;
  fifths: number;
  top: number;
  width?: number;
  /** The time signature, such as [3, 4], on the first line of a score. */
  time?: [number, number];
}

/** One line of music in a small picture of a score. */
export function ExcerptLine({ line, fifths, top, width = WIDTH, time }: ExcerptLineProps) {
  const signs = (fifths < 0 ? FLATS : SHARPS).slice(0, Math.abs(fifths));
  const start = startOf(fifths, Boolean(time));
  const timeAt = startOf(fifths) - 2 + TIME_WIDTH / 2;
  const xOf = (x: number) => start + x * (width - start);
  const staff = STAFF.map((step) => `M0 ${yOf(step)}h${width}`);
  const bars = line.bars.map((x) => `M${Math.min(width - 0.5, xOf(x))} ${yOf(8)}V${yOf(0)}`);
  const beams = line.beams ?? [];
  const joined = new Set(
    beams.flatMap(([first, last]) => Array.from({ length: last - first + 1 }, (_, i) => first + i)),
  );
  const { stems, beams: shapes } = beamShapes(line.notes, beams, xOf);
  return (
    <g transform={`translate(0 ${top})`}>
      <path d={[...staff, ...bars].join('')} className={styles.staff} />
      <path d={CLEF} transform="translate(3 19.5) scale(.9)" />
      {signs.map((step, i) => (
        <ExcerptSign key={step} kind={fifths < 0 ? 'flat' : 'sharp'} x={28 + i * SIGN_WIDTH} step={step} />
      ))}
      {time && (
        <>
          <text x={timeAt} y={yOf(6)} className={styles.time}>
            {time[0]}
          </text>
          <text x={timeAt} y={yOf(2)} className={styles.time}>
            {time[1]}
          </text>
        </>
      )}
      {line.notes.map((note, i) => (
        // Notes joined by a beam have their stems drawn with it, so their own stems and flags are left out.
        <ExcerptNote key={note.x} note={joined.has(i) ? { ...note, stem: false, flag: false } : note} x={xOf(note.x)} />
      ))}
      {stems && <path d={stems} className={styles.stem} />}
      {shapes && <path d={shapes} className={styles.beam} />}
    </g>
  );
}
