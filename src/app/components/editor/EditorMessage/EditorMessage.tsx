import { MessageLine } from '@/app/components/editor/MessageLine/MessageLine';
import type { ScoreEditor } from '@/app/components/editor/useScoreEditor';
import { useT } from '@/i18n/useT';

/** Below the score, so it never moves the notes. Shows the result of a change, or what to do next. */
export function EditorMessage({ editor }: { editor: ScoreEditor }) {
  const t = useT();
  const { draft, message, offersBacking, adjustBacking, stopAdding, undo } = editor;
  const text = message ?? (draft && t(draft.kind === 'note' ? 'message.addNote' : 'message.addRest'));
  return (
    <div role="status">
      {text && (
        <MessageLine text={text}>
          {offersBacking && (
            <button type="button" onClick={adjustBacking}>
              {t('followScore.adjust')}
            </button>
          )}
          {message && (
            <button type="button" onClick={undo}>
              {t('history.undo')}
            </button>
          )}
          {draft && (
            <button type="button" onClick={stopAdding}>
              {t('message.done')}
            </button>
          )}
        </MessageLine>
      )}
    </div>
  );
}
