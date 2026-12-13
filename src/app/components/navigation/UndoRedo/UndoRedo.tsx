import { useUndoKeys } from '@/app/hooks/useUndoKeys';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import styles from './UndoRedo.module.css';

interface UndoRedoProps {
  /** In place of changing the score at once, such as to select a note again. */
  onUndo?: () => void;
  onRedo?: () => void;
}

/** Takes changes to the score back, in every mode. */
export function UndoRedo({ onUndo, onRedo }: UndoRedoProps) {
  const t = useT();
  const store = useProjectStore();
  const { canUndo, canRedo } = useOpenProject();
  const undo = onUndo ?? store.undo;
  const redo = onRedo ?? store.redo;
  useUndoKeys(undo, redo);
  return (
    <div className={styles.undoRedo}>
      <button type="button" aria-label={t('history.undo')} disabled={!canUndo} onClick={undo}>
        <Icon name="undo" />
      </button>
      <button type="button" aria-label={t('history.redo')} disabled={!canRedo} onClick={redo}>
        <Icon name="redo" />
      </button>
    </div>
  );
}
