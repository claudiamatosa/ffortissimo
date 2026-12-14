import { useState } from 'react';
import { scorePdf } from '@/app/components/export/scorePdf';
import { useScoreFile } from '@/app/components/export/useScoreFile';
import { useOpenProject } from '@/core/project/projectStore';
import { Button } from '@/design-system/components/actions/Button/Button';
import { Dialog } from '@/design-system/components/feedback/Dialog/Dialog';
import { SwitchList } from '@/design-system/components/forms/SwitchList/SwitchList';
import { useT } from '@/i18n/useT';
import { download } from '@/shared/download';
import styles from './PrintDialog.module.css';

/** Asks what to print with the notes, then makes a PDF. */
export function PrintDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { name, write } = useScoreFile();
  const [strings, setStrings] = useState(true);
  const [fingers, setFingers] = useState(true);
  const { marks } = useOpenProject();
  const [pencil, setPencil] = useState(true);
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle');
  const isWorking = state === 'working';

  const save = async () => {
    setState('working');
    try {
      const music = write({ strings, fingers, stringName: (string) => t('string.name', { string }) });
      const pdf = await scorePdf(music, pencil ? marks : []);
      download(`${name}.pdf`, pdf);
      onClose();
    } catch {
      setState('failed');
    }
  };

  return (
    <Dialog
      title={t('print.title')}
      onCancel={onClose}
      details={
        <div className={styles.options}>
          <SwitchList
            switches={[
              { name: t('help.strings'), on: strings, onChange: setStrings },
              { name: t('help.fingers'), on: fingers, onChange: setFingers },
              { name: t('help.pencil'), on: pencil, onChange: setPencil },
            ]}
          />
          {state === 'failed' && (
            <p role="alert" className={styles.error}>
              {t('ready.pdfFailed')}
            </p>
          )}
        </div>
      }
      actions={
        <>
          <Button onClick={onClose}>{t('action.cancel')}</Button>
          <Button appearance="primary" disabled={isWorking} onClick={() => void save()}>
            {t(isWorking ? 'print.saving' : 'print.save')}
          </Button>
        </>
      }
    >
      {t('print.text')}
    </Dialog>
  );
}
