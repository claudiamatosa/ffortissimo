import type { ScoreEditor } from '@/app/components/editor/useScoreEditor';
import { Button } from '@/design-system/components/actions/Button/Button';
import { useT } from '@/i18n/useT';
import styles from './MeasureTools.module.css';

/** Makes the song longer or shorter, at the selected measure. Only for songs that are written here. */
export function MeasureTools({ editor }: { editor: ScoreEditor }) {
  const t = useT();
  const { addMeasure, removeMeasure } = editor;
  return (
    <fieldset className={styles.measures}>
      <legend>{t('measures.title')}</legend>
      <Button appearance="outlined-on-dark" disabled={!addMeasure} onClick={addMeasure}>
        {t('measures.add')}
      </Button>
      <Button appearance="outlined-on-dark" disabled={!removeMeasure} onClick={removeMeasure}>
        {t('measures.remove')}
      </Button>
    </fieldset>
  );
}
