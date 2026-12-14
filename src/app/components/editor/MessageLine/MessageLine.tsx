import type { ReactNode } from 'react';
import styles from './MessageLine.module.css';

/** Below the score, so it never moves the notes. Text, then buttons for what can be done about it. */
export function MessageLine({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className={styles.messageLine}>
      <p>{text}</p>
      {children}
    </div>
  );
}
