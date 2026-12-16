import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { SwitchList } from '@/design-system/components/forms/SwitchList/SwitchList';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './ShowSwitches.module.css';

interface ShowSwitchesProps {
  /** Whether the music scrolls along with playback. Practice only, so the editor leaves it out. */
  follow?: boolean;
  onFollow?: (on: boolean) => void;
  surface?: 'paper' | 'dark';
}

/** What is shown on the music: finger numbers, on every note or only where the string isn't the usual one, as when
 * printing, then pencil marks and the beat. */
export function ShowSwitches({ follow, onFollow, surface }: ShowSwitchesProps) {
  const t = useT();
  const { changeSettings } = useProjectStore();
  const { beatMarker = true, fingers = true, pencil = true } = useOpenProject().project.settings;
  return (
    <>
      <SwitchList
        surface={surface}
        switches={[
          {
            name: t('help.fingers'),
            on: fingers !== false,
            // Turned on again, they are where they were.
            onChange: (on) => changeSettings({ fingers: on && (fingers === 'unusual' ? 'unusual' : true) }),
          },
        ]}
      />
      {fingers !== false && (
        <div className={cx(styles.which, surface === 'dark' && styles.dark)}>
          <Choice
            layout="menu"
            surface={surface}
            label={t('fingers.which')}
            options={[
              { value: 'all', label: t('fingers.all') },
              { value: 'unusual', label: t('fingers.unusual') },
            ]}
            value={fingers === 'unusual' ? 'unusual' : 'all'}
            onChange={(which) => changeSettings({ fingers: which === 'unusual' ? 'unusual' : true })}
          />
          <p>{t('fingers.hint')}</p>
        </div>
      )}
      <SwitchList
        surface={surface}
        switches={[
          { name: t('help.pencil'), on: pencil, onChange: (on) => changeSettings({ pencil: on }) },
          { name: t('beatMarker.title'), on: beatMarker, onChange: (on) => changeSettings({ beatMarker: on }) },
          ...(onFollow ? [{ name: t('practice.follow'), on: Boolean(follow), onChange: onFollow }] : []),
        ]}
      />
    </>
  );
}
