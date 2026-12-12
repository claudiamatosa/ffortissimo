import type { ScoreEditor } from '@/app/pages/edit/useScoreEditor';
import { Button } from '@/design-system/components/actions/Button/Button';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import styles from './EditorMessage.module.css';

/** Below the score, so it never moves the notes. Says what a change did, or what to do next. */
export function EditorMessage({ editor }: { editor: ScoreEditor }) {
  const t = useT();
  const { draft, message, offersBacking, adjustBacking, stopAdding, undo } = editor;
  const text = message ?? (draft && t(draft.kind === 'note' ? 'message.addNote' : 'message.addRest'));
  return (
    <div role="status">
      {text && (
        <div className={styles.editorMessage}>
          <p>{text}</p>
          <div className={shared.actions}>
            {offersBacking && (
              <Button className={styles.button} appearance="primary" onClick={adjustBacking}>
                {t('followScore.adjust')}
              </Button>
            )}
            {message && (
              <Button className={styles.button} onClick={undo}>
                {t('history.undo')}
              </Button>
            )}
            {draft && (
              <Button className={styles.button} onClick={stopAdding}>
                {t('message.done')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
