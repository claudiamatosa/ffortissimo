import type { ReactNode } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './PageMenu.module.css';

interface PageMenuProps {
  name: string;
  /** What is chosen now, such as "D major". */
  value: string;
  children: (close: () => void) => ReactNode;
}

/** Something about the whole page of music, above it, with a menu to change it. */
export function PageMenu({ name, value, children }: PageMenuProps) {
  const t = useT();
  return (
    <Opener
      name={t('setting.name', { name, value })}
      className={styles.menu}
      buttonClass={styles.button}
      button={
        <>
          {value}
          <Icon name="down" />
        </>
      }
    >
      {(close) => <div className={styles.choices}>{children(close)}</div>}
    </Opener>
  );
}
