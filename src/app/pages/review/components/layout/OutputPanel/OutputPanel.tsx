import { type ReactNode, useId } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import shared from '@/design-system/shared.module.css';
import { cx } from '@/shared/cx';
import styles from './OutputPanel.module.css';

interface OutputPanelProps {
  icon: 'note' | 'wave';
  eyebrow: string;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}

export function OutputPanel({ icon, eyebrow, title, badge, children }: OutputPanelProps) {
  const id = useId();
  return (
    <section className={cx(shared.panel, styles.output)} aria-labelledby={id}>
      <header className={styles.header}>
        <span className={cx(shared.tile, icon === 'wave' && shared.greenTile)}>
          <Icon name={icon} />
        </span>
        <div>
          <p className={cx(shared.eyebrow, styles.eyebrow)}>{eyebrow}</p>
          <h2 id={id}>{title}</h2>
        </div>
        {badge}
      </header>
      {children}
    </section>
  );
}
