import { ShowSwitches } from '@/app/components/playback/ShowSwitches/ShowSwitches';
import { SoundControls } from '@/app/components/playback/SoundControls/SoundControls';
import { DifficultyChoice } from '@/app/components/score/DifficultyChoice/DifficultyChoice';
import { songPath } from '@/app/paths';
import { useOpenProject } from '@/core/project/projectStore';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './MorePanel.module.css';

/** On phones: the sound, the level, what is shown, and the other modes, which have no room of their own. */
export function MorePanel({ follow, onFollow }: { follow: boolean; onFollow: (on: boolean) => void }) {
  const t = useT();
  const { project } = useOpenProject();
  return (
    <Opener
      up
      name={t('more.title')}
      button={<Icon name="more" />}
      className={styles.more}
      buttonClass={styles.button}
      sheetClass={styles.sheet}
    >
      {() => (
        <>
          <h2>{t('sound.title')}</h2>
          <SoundControls />
          <DifficultyChoice />
          <h2>{t('help.show')}</h2>
          <ShowSwitches follow={follow} onFollow={onFollow} />
          <ButtonLink to={songPath(project.id, 'edit')}>{t('mode.arrange')}</ButtonLink>
        </>
      )}
    </Opener>
  );
}
