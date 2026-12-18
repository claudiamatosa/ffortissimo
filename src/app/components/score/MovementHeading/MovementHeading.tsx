import type { CSSProperties } from 'react';
import { cx } from '@/shared/cx';
import styles from './MovementHeading.module.css';

interface MovementHeadingProps {
  /** As the original writes it, such as "II. Andante". */
  title: string;
  className?: string;
  style?: CSSProperties;
}

/** The name or number of a movement, above its first line of music. */
export function MovementHeading({ title, className, style }: MovementHeadingProps) {
  return (
    <h3 className={cx(styles.heading, className)} style={style} translate="no">
      {title}
    </h3>
  );
}
