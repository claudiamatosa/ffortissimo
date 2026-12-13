import { ShowSwitches } from '@/app/components/playback/ShowSwitches/ShowSwitches';
import { useOpenProject } from '@/core/project/projectStore';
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

/** Which note is played, and what is shown on the music. */
export function PlayingHelp({ position, follow, onFollow }: PlayingHelpProps) {
  const t = useT();
  const { score } = useOpenProject();
  const isLarge = useMediaQuery('(min-width: 1101px)');
  const note = score.notes.findLast(({ start }) => start <= position) ?? score.notes[0];
  return (
    <SidePanel
      title={t('help.title')}
      collapse={t('help.collapse')}
      expand={t('help.expand')}
      startsCollapsed={!isLarge}
    >
      {note && (
        <p className={styles.note}>
          <strong>{t(`note.${note.midi % 12}` as 'note.0')}</strong>
          <span>{t('help.note')}</span>
        </p>
      )}
      <h3 className={styles.heading}>{t('help.show')}</h3>
      <ShowSwitches surface="dark" follow={follow} onFollow={onFollow} />
    </SidePanel>
  );
}
