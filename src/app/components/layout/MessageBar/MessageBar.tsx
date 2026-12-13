import { type ReactNode, useId } from 'react';
import { ProgressBar } from '@/design-system/components/feedback/ProgressBar/ProgressBar';
import styles from './MessageBar.module.css';

interface MessageBarProps {
  title: ReactNode;
  children: ReactNode;
  /** How much is done, shown as a line across the bar. */
  progress?: { label: string; percent: number };
  /** Such as a button to cancel. */
  action?: ReactNode;
}

/** The raspberry bar where there is nothing to play yet: what is going on, and how far it is. */
export function MessageBar({ title, children, progress, action }: MessageBarProps) {
  const id = useId();
  return (
    <section className={styles.bar} aria-labelledby={id}>
      {progress && <ProgressBar surface="bar" label={progress.label} percent={progress.percent} />}
      <div className={styles.words}>
        <strong id={id}>{title}</strong>
        <p>{children}</p>
      </div>
      {action}
    </section>
  );
}
