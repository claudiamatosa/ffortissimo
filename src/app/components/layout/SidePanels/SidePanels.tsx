import type { ReactNode } from 'react';
import styles from './SidePanels.module.css';

/** The column beside a full score, on practice and edit. */
export function SidePanels({ children }: { children: ReactNode }) {
  return <div className={styles.sidePanels}>{children}</div>;
}
