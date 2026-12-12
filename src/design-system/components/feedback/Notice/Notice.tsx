import type { ReactNode } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import shared from '@/design-system/shared.module.css';
import { cx } from '@/shared/cx';
import styles from './Notice.module.css';

interface NoticeProps {
  title: string;
  className?: string;
  children: ReactNode;
  actions?: ReactNode;
}

/** Says what went wrong, then offers the next thing to try. */
export function Notice({ title, className, children, actions }: NoticeProps) {
  return (
    <div className={cx(styles.notice, className)} role="alert">
      <Icon name="error" className={styles.icon} />
      <h2>{title}</h2>
      <p>{children}</p>
      {actions && <div className={shared.actions}>{actions}</div>}
    </div>
  );
}
