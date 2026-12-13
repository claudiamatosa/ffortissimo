import { type ReactNode, useId, useState } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './SidePanel.module.css';

interface SidePanelProps {
  title: string;
  /** What the button does, such as "Collapse Playing help". */
  collapse: string;
  expand: string;
  /** Starts as a tab, where there is little room. */
  startsCollapsed?: boolean;
  children: ReactNode;
}

/** A panel beside the music. It scrolls by itself, and collapses to a tab to leave room. */
export function SidePanel({ title, collapse, expand, startsCollapsed = false, children }: SidePanelProps) {
  const id = useId();
  const [collapsed, setCollapsed] = useState(startsCollapsed);
  return (
    <aside className={cx(styles.panel, collapsed && styles.collapsed)} aria-labelledby={id}>
      <header>
        <h2 id={id}>{title}</h2>
        <button
          type="button"
          aria-label={collapsed ? expand : collapse}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name={collapsed ? 'left' : 'right'} />
        </button>
      </header>
      {!collapsed && <div className={styles.content}>{children}</div>}
    </aside>
  );
}
