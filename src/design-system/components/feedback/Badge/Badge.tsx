import type { ReactNode } from 'react';
import { cx } from '@/shared/cx';
import styles from './Badge.module.css';

interface BadgeProps {
  tone?: 'neutral' | 'positive';
  /** A name or code that stays the same in every language. */
  name?: boolean;
  testId?: string;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', name, testId, className, children }: BadgeProps) {
  return (
    <span
      className={cx(styles.badge, tone === 'positive' && styles.positive, className)}
      data-testid={testId}
      translate={name ? 'no' : undefined}
    >
      {children}
    </span>
  );
}
