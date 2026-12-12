import type { ReactNode } from 'react';
import { cx } from '@/shared/cx';
import styles from './ToolGroup.module.css';

const COLUMNS = { 2: styles.columns2, 3: styles.columns3, 4: styles.columns4, 6: styles.columns6 };

interface ToolGroupProps {
  label: string;
  /** How many tools fit side by side. */
  columns: keyof typeof COLUMNS;
  /** Shares a row with the next group. */
  half?: boolean;
  children: ReactNode;
}

/** Editor tools under a heading, in a grid. Groups go inside an element with the shared `toolGroups` class. */
export function ToolGroup({ label, columns, half, children }: ToolGroupProps) {
  return (
    <fieldset className={cx(styles.toolGroup, half && styles.half)}>
      <legend>{label}</legend>
      <div className={cx(styles.tools, COLUMNS[columns])}>{children}</div>
    </fieldset>
  );
}
