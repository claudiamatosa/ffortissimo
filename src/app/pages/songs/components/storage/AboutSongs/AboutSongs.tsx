import { useId } from 'react';
import { ToolCredits } from '@/app/components/credits/ToolCredits/ToolCredits';
import { type Colours, useColours } from '@/app/hooks/useColours';
import { useShortcutSetting } from '@/app/hooks/useShortcuts';
import { AudioTools } from '@/app/pages/songs/components/storage/AudioTools/AudioTools';
import type { SavedSong } from '@/core/project/library';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { Switch } from '@/design-system/components/forms/Switch/Switch';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import { megabytes } from '@/shared/format';
import styles from './AboutSongs.module.css';

/** The space that songs and tools take, what the app is made with, and the settings for colours and shortcuts. */
export function AboutSongs({ songs }: { songs: SavedSong[] }) {
  const t = useT();
  const id = useId();
  const [shortcuts, setShortcuts] = useShortcutSetting();
  const [colours, setColours] = useColours();
  const size = megabytes(songs.reduce((sum, { bytes }) => sum + bytes, 0));
  const count = songs.length;
  return (
    <Opener
      name={count ? t('songs.summary', { count, size }) : t('songs.aboutApp')}
      button={count ? t('songs.summary', { count, size }) : t('songs.aboutApp')}
      buttonClass={styles.button}
      sheetClass={styles.sheet}
    >
      {() => (
        <>
          {count > 0 && (
            <section>
              <h2>{t('songs.storage', { count, size })}</h2>
              <p>{t('songs.storageHint')}</p>
            </section>
          )}
          <AudioTools />
          <section>
            <h2>{t('colours.title')}</h2>
            <Choice
              label={t('colours.title')}
              options={[
                { value: 'auto' as Colours, label: t('colours.auto') },
                { value: 'light' as Colours, label: t('colours.light') },
                { value: 'dark' as Colours, label: t('colours.dark') },
              ]}
              value={colours}
              onChange={setColours}
            />
            <p>{t('colours.hint')}</p>
          </section>
          <section className={styles.shortcuts}>
            <h2 id={id}>{t('shortcuts.setting')}</h2>
            <Switch on={shortcuts} labelledBy={id} onChange={setShortcuts} />
            <p>{t('shortcuts.hint')}</p>
          </section>
          <ToolCredits />
        </>
      )}
    </Opener>
  );
}
