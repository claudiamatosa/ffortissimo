import { useState } from 'react';
import { scorePdf } from '@/app/components/export/scorePdf';
import { useScoreFile } from '@/app/components/export/useScoreFile';
import { type Shown, ViolinChoice } from '@/app/components/score/ViolinChoice/ViolinChoice';
import { shownHelp } from '@/app/shownHelp';
import { useOpenProject } from '@/core/project/projectStore';
import { forViolin, isOf } from '@/core/score/violins';
import { Button } from '@/design-system/components/actions/Button/Button';
import { Dialog } from '@/design-system/components/feedback/Dialog/Dialog';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { SwitchList } from '@/design-system/components/forms/SwitchList/SwitchList';
import { useT } from '@/i18n/useT';
import { download } from '@/shared/download';
import styles from './PrintDialog.module.css';

/** Asks what to print with the notes, then makes a PDF. */
export function PrintDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { name, write } = useScoreFile();
  const [fingers, setFingers] = useState(true);
  const [which, setWhich] = useState<'all' | 'unusual'>('all');
  const { score, marks } = useOpenProject();
  const [shown, setShown] = useState<Shown>('both');
  const [pencil, setPencil] = useState(true);
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle');
  const isWorking = state === 'working';

  const save = async () => {
    setState('working');
    try {
      const violin = score.other && shown !== 'both' ? shown : undefined;
      // Paper has finger numbers at most: strings and note names are for learning on the screen.
      const numbered = fingers && (which === 'all' ? true : 'unusual');
      const music = write(shownHelp(t, score, { strings: false, fingers: numbered, noteNames: false }), violin);
      // Alone, either one is the first on the paper.
      const own = violin ? marks.filter(isOf(violin)).map((mark) => forViolin(mark, 1)) : marks;
      const pdf = await scorePdf(music, pencil ? own : []);
      download(`${name}${violin ? `-violin-${violin}` : ''}.pdf`, pdf);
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
          {score.other && <ViolinChoice value={shown} onChange={setShown} />}
          <SwitchList switches={[{ name: t('help.fingers'), on: fingers, onChange: setFingers }]} />
          {fingers && (
            <>
              <Choice
                layout="menu"
                label={t('print.fingers')}
                options={[
                  { value: 'all', label: t('print.fingers.all') },
                  { value: 'unusual', label: t('print.fingers.unusual') },
                ]}
                value={which}
                onChange={setWhich}
              />
              <p>{t('print.fingers.hint')}</p>
            </>
          )}
          <SwitchList switches={[{ name: t('help.pencil'), on: pencil, onChange: setPencil }]} />
          {state === 'failed' && (
            <p role="alert" className={styles.error}>
              {t('print.failed')}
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
