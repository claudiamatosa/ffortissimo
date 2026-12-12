import type { ReactNode } from 'react';
import { cx } from '@/shared/cx';
import styles from './ToolGroup.module.css';

interface ToolGroupProps {
  label: string;
  /** How many tools fit side by side. */
  columns: 2 | 3 | 4 | 6;
  /** Shares a row with the next group. */
  half?: boolean;
  children: ReactNode;
}

/** Editor tools under a heading, in a grid. Groups go inside an element with the shared `toolGroups` class. */
export function ToolGroup({ label, columns, half, children }: ToolGroupProps) {
  return (
    <fieldset className={cx(styles.toolGroup, half && styles.half)}>
      <legend>{label}</legend>
      <div className={cx(styles.tools, styles[`columns${columns}`])}>{children}</div>
    </fieldset>
  );
}
