import type { ReactNode } from 'react';
import { cx } from '@/shared/cx';
import styles from './ScorePaper.module.css';

interface ScorePaperProps {
  title: string;
  part: string;
  /** Small print at the top left and right. */
  details: [left: string, right: string];
  /** Where the title comes in the page's outline. */
  heading?: 'h2' | 'h3';
  className?: string;
  children: ReactNode;
}

export function ScorePaper({
  title,
  part,
  details: [left, right],
  heading: Heading = 'h3',
  className,
  children,
}: ScorePaperProps) {
  return (
    <div className={cx(styles.paper, className)} data-testid="score-paper">
      <p className={styles.details}>
        <span>{left}</span>
        <span>{right}</span>
      </p>
      <Heading translate="no">{title}</Heading>
      <p className={styles.part}>{part}</p>
      {children}
    </div>
  );
}
