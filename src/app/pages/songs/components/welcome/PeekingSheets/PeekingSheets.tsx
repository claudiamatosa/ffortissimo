import { type CSSProperties, useState } from 'react';
import { ExcerptLine } from '@/app/components/score/ExcerptLine/ExcerptLine';
import { LINE, startOf, WIDTH, yOf } from '@/app/components/score/ScoreExcerpt/staff';
import styles from './PeekingSheets.module.css';
import { SHEET_WIDTH, TUNES, type TuneLine } from './tunes';

/**
 * How far each sheet leans, from left to right, as the least and the most, in degrees. Each keeps the way it leans in
 * Figma, which turns the other way for the same angle, so the signs here are the opposite of the drawing's.
 */
const TILTS: [number, number][] = [
  [-3.8, -2.4],
  [1.6, 3],
  [0.5, 1.6],
  [-3, -1.6],
  [2.4, 3.8],
];

/** Two lines of music, without the room above the first that a score has, so that more shows. */
// As tall for its width as before the music was made smaller, so that the sheets keep their shape.
const VIEW = `0 16 ${SHEET_WIDTH} ${((LINE + 68) * SHEET_WIDTH) / WIDTH}`;

/**
 * The curves of a line's slurs, under the notes, where the stems point up, and over them where they point down, as
 * ExcerptNote draws them.
 */
function slurPaths({ notes, slurs }: TuneLine, fifths: number, hasTime: boolean) {
  const start = startOf(fifths, hasTime);
  const xOf = (x: number) => start + x * (SHEET_WIDTH - start);
  return slurs.map(([from, to]) => {
    const [first, last] = [notes[from], notes[to]];
    const isBelow = first.step < 4;
    const [x1, x2] = [xOf(first.x), xOf(last.x)];
    const edge = (step: number) => yOf(step) + (isBelow ? 7 : -7);
    const [y1, y2] = [edge(first.step), edge(last.step)];
    const bulge = (isBelow ? Math.max(y1, y2) : Math.min(y1, y2)) + (isBelow ? 7 : -7);
    // Thicker in the middle than at the ends, as an engraved slur is.
    return `M${x1} ${y1}Q${(x1 + x2) / 2} ${bulge} ${x2} ${y2}Q${(x1 + x2) / 2} ${bulge + (isBelow ? -2 : 2)} ${x1} ${y1}Z`;
  });
}

/** Five different tunes in a random order, and a tilt for each, different every time the page opens. */
export function chooseSheets(random = Math.random) {
  const tunes = [...TUNES];
  return TILTS.map(([least, most]) => {
    const [tune] = tunes.splice(Math.floor(random() * tunes.length), 1);
    return { ...tune, tilt: least + random() * (most - least) };
  });
}

/**
 * Sheets of music behind the bar at the bottom of the first page, as a hint of what the page will hold: the start of a
 * tune on each, without its name. Only their tops show.
 */
export function PeekingSheets({ random }: { random?: () => number }) {
  const [sheets] = useState(() => chooseSheets(random));
  return (
    <div className={styles.sheets} aria-hidden="true">
      {sheets.map(({ name, lines, fifths, time, tilt }) => (
        <div key={name} className={styles.sheet} style={{ '--tilt': `${tilt.toFixed(2)}deg` } as CSSProperties}>
          {/* biome-ignore lint/a11y/noSvgWithoutTitle: the sheets are hidden from screen readers, as decoration. */}
          <svg viewBox={VIEW}>
            {lines.map((line, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: lines never change places.
              <g key={i}>
                <ExcerptLine
                  line={line}
                  fifths={fifths}
                  top={i * LINE}
                  width={SHEET_WIDTH}
                  time={i ? undefined : time}
                />
                {slurPaths(line, fifths, !i).map((d) => (
                  <path key={d} d={d} transform={`translate(0 ${i * LINE})`} />
                ))}
              </g>
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}
