import type { Violins } from '@/app/components/editor/useViolins';
import { ViolinName } from '@/app/components/editor/ViolinName/ViolinName';
import { bottomOf } from '@/app/components/score/ScoreView/geometry';
import type { DrawnMeasure } from '@/app/components/score/ScoreView/useDrawnScore';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import styles from './ViolinNames.module.css';

const VIOLINS = [1, 2] as const;
const STAFF = 4;

interface ViolinNamesProps {
  violins: Violins;
  /** Of both staves together. */
  measures: DrawnMeasure[];
  /** Nothing can be changed, as while recording. */
  locked?: boolean;
}

/** The names of two violins at the left of the music: with buttons at the first line, and as text at the others. */
export function ViolinNames({ violins, measures, locked }: ViolinNamesProps) {
  const t = useT();
  const { open, nameOf, isMuted, choose, toggleMute } = violins;
  const [first, ...lines] = measures.filter((measure, i) => measure.top !== measures[i - 1]?.top);
  if (!first) return null;
  const topOf = (line: DrawnMeasure, violin: 1 | 2) => (violin === 1 ? line.top : bottomOf(line) - STAFF * line.gap);
  return (
    <>
      <fieldset className={styles.names} style={{ top: first.top }} disabled={locked}>
        <legend className={shared.visuallyHidden}>{t('violins.title')}</legend>
        {VIOLINS.map((violin) => (
          // At its own staff, or lower where large buttons need more room than there is between the staves.
          <div key={violin} style={violin === 1 ? { minHeight: topOf(first, 2) - first.top } : undefined}>
            <ViolinName
              name={nameOf(violin)}
              open={violin === open}
              muted={isMuted(violin)}
              onOpen={() => choose(violin)}
              onMute={() => toggleMute(violin)}
            />
          </div>
        ))}
      </fieldset>
      {lines.flatMap((line) =>
        VIOLINS.map((violin) => (
          <span
            key={`${line.start}-${violin}`}
            className={styles.line}
            style={{ top: topOf(line, violin), height: STAFF * line.gap }}
            aria-hidden="true"
          >
            {nameOf(violin)}
          </span>
        )),
      )}
      <p className={shared.visuallyHidden} aria-live="polite">
        {t('violins.open', { violin: open })}
      </p>
    </>
  );
}
