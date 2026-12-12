import { useLocation } from 'react-router';
import { WorkflowStep } from '@/app/components/navigation/WorkflowStep/WorkflowStep';
import { PATHS } from '@/app/paths';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import styles from './SongsLink.module.css';

/** The way to earlier songs from every page. It looks like a workflow step, but stands apart because it isn't one. */
export function SongsLink() {
  const t = useT();
  const isCurrent = useLocation().pathname === PATHS.songs;
  return (
    <WorkflowStep
      to={PATHS.songs}
      current={isCurrent && 'page'}
      marker={<Icon name="songs" />}
      className={styles.songsLink}
    >
      {t('songs.title')}
    </WorkflowStep>
  );
}
