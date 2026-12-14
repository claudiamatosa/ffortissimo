import type { CSSProperties } from 'react';
import { type Place, STRINGS, semitonesAbove } from '@/core/score/strings';
import type { ViolinString } from '@/core/score/types';
import { cx } from '@/shared/cx';
import styles from './Fingerboard.module.css';

interface FingerboardProps {
  /** The note that is played, and every place to show it at. */
  midi: number;
  places: Place[];
  /** The string it is played on. */
  current?: ViolinString;
}

/** Where the four fingers go in first position, in semitones above the open string. */
const FINGER_PLACES = [2, 4, 5, 7];
/** How much of a string is drawn: enough for first position and a little more, or for the highest notes. */
const SHORT = 0.644;
const LONG = 0.78;
const MOST_ON_SHORT = 17;

/** The fingerboard from the side, with a finger on each string. The text beside it says the same. */
export function Fingerboard({ midi, places, current }: FingerboardProps) {
  const drawn = places.some(({ string }) => semitonesAbove(string, midi) > MOST_ON_SHORT) ? LONG : SHORT;
  /** Each octave halves what is left of the string. */
  const along = (semitones: number) => ({ '--along': (1 - 2 ** (-semitones / 12)) / drawn }) as CSSProperties;
  return (
    <div className={styles.board} aria-hidden="true" data-testid="fingerboard">
      <span className={styles.nut} />
      {FINGER_PLACES.map((semitones) => (
        <span key={semitones} className={styles.place} style={along(semitones)} />
      ))}
      {STRINGS.map((string) => {
        const place = places.find((p) => p.string === string);
        const above = semitonesAbove(string, midi);
        return (
          <div key={string} className={styles.string} translate="no">
            {string}
            {place && (
              <span
                className={cx(styles.finger, above === 0 && styles.open, string === current && styles.current)}
                style={along(above)}
              >
                {place.finger}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
