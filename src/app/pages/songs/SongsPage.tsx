import { AppShell } from '@/app/components/layout/AppShell/AppShell';
import { SongList } from '@/app/components/songs/SongList/SongList';
import { useSongs } from '@/app/hooks/useSongs';
import { PATHS } from '@/app/paths';
import { ACCEPTED_FILES } from '@/core/project/practiceFile';
import { useProjectStore } from '@/core/project/projectStore';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { FileButton } from '@/design-system/components/actions/FileButton/FileButton';
import { InfoNote } from '@/design-system/components/feedback/InfoNote/InfoNote';
import { Notice } from '@/design-system/components/feedback/Notice/Notice';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { megabytes } from '@/shared/format';
import { AudioTools } from './components/storage/AudioTools/AudioTools';
import styles from './SongsPage.module.css';

export function SongsPage() {
  const t = useT();
  const songs = useSongs();
  const { problem, openFile } = useProjectStore();
  const size = megabytes((songs ?? []).reduce((sum, { bytes }) => sum + bytes, 0));

  return (
    <AppShell eyebrow={t('songs.eyebrow')} title={t('songs.title')} intro={t('songs.intro')}>
      <div className={shared.columns}>
        <div className={styles.songs}>
          {problem?.reason === 'song-not-found' && (
            <Notice
              title={t('failure.song-not-found.title')}
              actions={
                <FileButton appearance="primary" accept={ACCEPTED_FILES} onFile={(file) => void openFile(file)}>
                  {t('file.open')}
                </FileButton>
              }
            >
              {t('failure.song-not-found.text')}
            </Notice>
          )}
          {songs && songs.length > 0 && <SongList songs={songs} label={t('songs.title')} heading="h2" />}
          {songs?.length === 0 && (
            <section className={cx(shared.panel, styles.none)}>
              <h2>{t('songs.none')}</h2>
              <p>{t('songs.noneHint')}</p>
              <ButtonLink className={styles.add} appearance="primary" to={PATHS.import}>
                {t('songs.add')}
              </ButtonLink>
            </section>
          )}
        </div>
        <div className={styles.songs}>
          {songs && songs.length > 0 && (
            <InfoNote title={t('songs.storage', { count: songs.length, size })}>{t('songs.storageHint')}</InfoNote>
          )}
          <AudioTools />
        </div>
      </div>
    </AppShell>
  );
}
