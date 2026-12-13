import { useId } from 'react';
import { ToolCredits } from '@/app/components/credits/ToolCredits/ToolCredits';
import { useShortcutSetting } from '@/app/hooks/useShortcuts';
import { AudioTools } from '@/app/pages/songs/components/storage/AudioTools/AudioTools';
import type { SavedSong } from '@/core/project/library';
import { Switch } from '@/design-system/components/forms/Switch/Switch';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import { megabytes } from '@/shared/format';
import styles from './AboutSongs.module.css';

/** The space that songs and tools take, what the app is made with, and the switch for shortcuts. */
export function AboutSongs({ songs }: { songs: SavedSong[] }) {
  const t = useT();
  const id = useId();
  const [shortcuts, setShortcuts] = useShortcutSetting();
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
