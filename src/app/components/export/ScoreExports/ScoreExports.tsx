import { useState } from 'react';
import { scorePdf } from '@/app/components/export/scorePdf';
import { useOpenProject } from '@/core/project/projectStore';
import { DownloadRow } from '@/design-system/components/actions/DownloadRow/DownloadRow';
import { useT } from '@/i18n/useT';
import { download } from '@/shared/download';
import { fileSlug } from '@/shared/format';
import styles from './ScoreExports.module.css';

const MUSICXML_TYPE = 'application/vnd.recordare.musicxml+xml';

/** The score at the level that is open, to print or for another app. */
export function ScoreExports() {
  const t = useT();
  const { project, musicXml } = useOpenProject();
  const { title, settings } = project;
  const [pdf, setPdf] = useState<'idle' | 'working' | 'failed'>('idle');
  const name = `${fileSlug(title)}-${settings.difficulty.toLowerCase()}`;

  const savePdf = async () => {
    setPdf('working');
    try {
      download(`${name}.pdf`, await scorePdf(musicXml));
      setPdf('idle');
    } catch {
      setPdf('failed');
    }
  };

  return (
    <section aria-labelledby="export-music">
      <h2 id="export-music">{t('export.music')}</h2>
      <DownloadRow label={t('export.print')} format="PDF" disabled={pdf === 'working'} onClick={() => void savePdf()} />
      <DownloadRow
        label={t('export.otherApps')}
        format="MusicXML"
        onClick={() => download(`${name}.musicxml`, new Blob([musicXml], { type: MUSICXML_TYPE }))}
      />
      {pdf === 'failed' && (
        <p role="alert" className={styles.error}>
          {t('ready.pdfFailed')}
        </p>
      )}
    </section>
  );
}
