import { ShowSwitches } from '@/app/components/playback/ShowSwitches/ShowSwitches';
import { SoundControls } from '@/app/components/playback/SoundControls/SoundControls';
import { DifficultyChoice } from '@/app/components/score/DifficultyChoice/DifficultyChoice';
import { ViolinChoice } from '@/app/components/score/ViolinChoice/ViolinChoice';
import { useShownViolins } from '@/app/hooks/useShownViolins';
import { songPath } from '@/app/paths';
import { useOpenProject } from '@/core/project/projectStore';
import { Button } from '@/design-system/components/actions/Button/Button';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './MorePanel.module.css';

interface MorePanelProps {
  follow: boolean;
  onFollow: (on: boolean) => void;
  /** Starts writing on the music. */
  onPencil: () => void;
}

/** On phones: the sound, the level, what is shown, the pencil and the other modes, which have no room of their own. */
export function MorePanel({ follow, onFollow, onPencil }: MorePanelProps) {
  const t = useT();
  const { project } = useOpenProject();
  const violins = useShownViolins();
  return (
    <Opener
      up
      name={t('more.title')}
      button={<Icon name="more" />}
      className={styles.more}
      buttonClass={styles.button}
      sheetClass={styles.sheet}
    >
      {(close) => (
        <>
          <h2>{t('sound.title')}</h2>
          <SoundControls />
          <DifficultyChoice />
          {violins.areTwo && (
            <ViolinChoice withBoth={violins.canShowBoth} value={violins.shown} onChange={violins.show} />
          )}
          <h2>{t('help.show')}</h2>
          <ShowSwitches follow={follow} onFollow={onFollow} />
          <Button
            onClick={() => {
              close();
              onPencil();
            }}
          >
            {t('pencil.open')}
          </Button>
          <ButtonLink to={songPath(project.id, 'edit')}>{t('mode.arrange')}</ButtonLink>
        </>
      )}
    </Opener>
  );
}
