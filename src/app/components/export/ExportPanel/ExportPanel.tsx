import { useEffect, useRef } from 'react';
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
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const pressed = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== 'e')
        return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      button.current!.click();
    };
    document.addEventListener('keydown', pressed);
    return () => document.removeEventListener('keydown', pressed);
  }, []);
  return (
    <Opener
      name={t('export.title')}
      button={
        <>
          <span className={styles.words}>{t('export.title')}</span>
          <Icon name="download" className={styles.icon} />
        </>
      }
      buttonRef={button}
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
