import { useMemo } from 'react';
import { ShowSwitches } from '@/app/components/playback/ShowSwitches/ShowSwitches';
import { Fingerboard } from '@/app/components/score/Fingerboard/Fingerboard';
import { ViolinChoice } from '@/app/components/score/ViolinChoice/ViolinChoice';
import { usePitchText } from '@/app/hooks/usePitchText';
import { useShownViolins } from '@/app/hooks/useShownViolins';
import { useOpenProject } from '@/core/project/projectStore';
import { fingerings } from '@/core/score/strings';
import { SidePanel } from '@/design-system/components/navigation/SidePanel/SidePanel';
import { useT } from '@/i18n/useT';
import { useMediaQuery } from '@/shared/useMediaQuery';
import styles from './PlayingHelp.module.css';

interface PlayingHelpProps {
  /** The written place playback is at, in ticks. */
  position: number;
  follow: boolean;
  onFollow: (on: boolean) => void;
}

/** Which note is played and how, and what is shown on the music. */
export function PlayingHelp({ position, follow, onFollow }: PlayingHelpProps) {
  const t = useT();
  const { score } = useOpenProject();
  const violins = useShownViolins();
  const { letter } = usePitchText();
  const places = useMemo(() => fingerings(score), [score]);
  const isLarge = useMediaQuery('(min-width: 1101px)');
  const note = score.notes.findLast(({ start }) => start <= position) ?? score.notes[0];
  const place = note && places.get(note.start);
  return (
    <SidePanel
      title={t('help.title')}
      collapse={t('help.collapse')}
      expand={t('help.expand')}
      startsCollapsed={!isLarge}
    >
      {note && place && (
        <div className={styles.note}>
          <Fingerboard midi={note.midi} places={[place]} current={place.string} />
          <p>
            <strong>{t('help.played', { note: letter(note.midi, note.alter), finger: String(place.finger) })}</strong>
            <span>{t('help.onString', { string: place.string })}</span>
          </p>
        </div>
      )}
      {violins.areTwo && (
        <ViolinChoice surface="dark" className={styles.violins} value={violins.shown} onChange={violins.show} />
      )}
      <h3 className={styles.heading}>{t('help.show')}</h3>
      <ShowSwitches surface="dark" follow={follow} onFollow={onFollow} />
    </SidePanel>
  );
}
