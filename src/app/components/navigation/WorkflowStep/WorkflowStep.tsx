import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/shared/cx';
import styles from './WorkflowStep.module.css';

interface WorkflowStepProps {
  /** Where it goes. A step that is not open yet has nowhere to go. */
  to?: string;
  /** Set on the one that is open: a step of the workflow, or another page. */
  current?: 'step' | 'page' | false;
  /** A number, a tick or an icon. */
  marker: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A place in the menu, with a marker before its name. */
export function WorkflowStep({ to, current, marker, className, children }: WorkflowStepProps) {
  const content = (
    <>
      <span className={styles.number} aria-hidden="true">
        {marker}
      </span>
      {children}
    </>
  );
  if (to === undefined)
    return (
      // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: a step that is not open yet has nowhere to go.
      <span className={cx(styles.step, styles.disabled, className)} role="link" aria-disabled="true">
        {content}
      </span>
    );
  return (
    <Link to={to} className={cx(styles.step, current && styles.current, className)} aria-current={current || undefined}>
      {content}
    </Link>
  );
}
