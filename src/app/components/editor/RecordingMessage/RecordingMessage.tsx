import { MessageLine } from '@/app/components/editor/MessageLine/MessageLine';
import type { Recording } from '@/app/components/editor/useRecording';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { useT } from '@/i18n/useT';
import styles from './RecordingMessage.module.css';

/** Below the score: how many notes a recording has written and how, or what went wrong. */
export function RecordingMessage({ recording, onUndo }: { recording: Recording; onUndo: () => void }) {
  const t = useT();
  const { problem, written, start, dismiss } = recording;
  return (
    <div role="status">
      {problem && (
        <MessageLine text={t(`record.problem.${problem}`)}>
          <button type="button" onClick={start}>
            {t('record.again')}
          </button>
          <button type="button" onClick={dismiss}>
            {t('message.done')}
          </button>
        </MessageLine>
      )}
      {!problem && written && (
        <MessageLine text={t(written.hasSound ? 'record.written' : 'record.deleted', { count: written.count })}>
          <Choice
            className={styles.style}
            surface="dark"
            label={t('record.style')}
            options={[
              { value: 'easy', label: t('record.easy') },
              { value: 'sung', label: t('record.sung') },
            ]}
            value={written.style}
            onChange={written.changeStyle}
          />
          {written.hasSound && (
            <button type="button" onClick={written.deleteSound}>
              {t('record.deleteSound')}
            </button>
          )}
          <button type="button" onClick={onUndo}>
            {t('history.undo')}
          </button>
        </MessageLine>
      )}
    </div>
  );
}
