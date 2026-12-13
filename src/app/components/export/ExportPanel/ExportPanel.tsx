import { AudioExports } from '@/app/components/export/AudioExports/AudioExports';
import { ScoreExports } from '@/app/components/export/ScoreExports/ScoreExports';
import { useProjectStore } from '@/core/project/projectStore';
import { DownloadRow } from '@/design-system/components/actions/DownloadRow/DownloadRow';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './ExportPanel.module.css';

/** Everything that can be taken out of the app: the music, the sound and the whole song. */
export function ExportPanel() {
  const t = useT();
  const { saveFile } = useProjectStore();
  return (
    <Opener
      name={t('export.title')}
      button={
        <>
          <span className={styles.words}>{t('export.title')}</span>
          <Icon name="download" className={styles.icon} />
        </>
      }
      buttonClass={styles.button}
      sheetClass={styles.sheet}
    >
      {() => (
        <>
          <ScoreExports />
          <AudioExports />
          <section aria-labelledby="export-song">
            <h2 id="export-song">{t('export.song')}</h2>
            <DownloadRow label={t('export.keep')} format=".ffortissimo" onClick={saveFile} />
          </section>
        </>
      )}
    </Opener>
  );
}
