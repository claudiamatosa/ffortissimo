import { type ReactNode, useEffect, useId, useRef } from 'react';
import { Button } from '@/design-system/components/actions/Button/Button';
import shared from '@/design-system/shared.module.css';
import { cx } from '@/shared/cx';
import styles from './Dialog.module.css';

interface DialogProps {
  title: string;
  children: ReactNode;
  /** What confirming and cancelling do, such as "Delete song" and "Keep song". */
  confirm?: string;
  cancel?: string;
  /** For what can't be undone. */
  danger?: boolean;
  onConfirm?: () => void;
  onCancel: () => void;
  /** In place of the two buttons, where one of them is something else, such as a file button. */
  actions?: ReactNode;
  /** Below the text, such as a list to choose from. */
  details?: ReactNode;
}

/** Asks before doing something. Show it to open it. Escape and a click outside cancel. */
export function Dialog({
  title,
  children,
  confirm,
  cancel,
  danger,
  onConfirm,
  onCancel,
  actions,
  details,
}: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current!.showModal(), []);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clicking outside is a shortcut; the keyboard has Escape and the button.
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={onCancel}
      onClick={(event) => {
        if (event.target === dialog.current) onCancel();
      }}
    >
      <div className={styles.content}>
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-text`}>{children}</p>
        {details}
        <div className={cx(shared.actions, styles.actions)}>
          {actions ?? (
            <>
              <Button onClick={onCancel}>{cancel}</Button>
              <Button appearance={danger ? 'danger' : 'primary'} onClick={onConfirm}>
                {confirm}
              </Button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
