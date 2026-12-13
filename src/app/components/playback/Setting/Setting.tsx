import type { ReactNode } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './Setting.module.css';

interface SettingProps {
  name: string;
  /** What is chosen now, such as "Adagio, 70". */
  value: string;
  children: ReactNode;
}

/** A setting on the playback bar. It says what is chosen, and grows upwards into one sheet with the choices. */
export function Setting({ name, value, children }: SettingProps) {
  const t = useT();
  return (
    <Opener
      up
      name={t('setting.name', { name, value })}
      className={styles.setting}
      buttonClass={styles.button}
      sheetClass={styles.sheet}
      button={
        <>
          <span className={styles.words}>
            <span>{name}</span> <strong>{value}</strong>
          </span>
          <Icon name="up" />
        </>
      }
    >
      {() => children}
    </Opener>
  );
}
