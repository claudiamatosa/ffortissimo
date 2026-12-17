import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import styles from './HomrNotice.module.css';

/** The notice that homr's licence asks for, shown while it reads. Your music has the credits for every tool. */
export function HomrNotice() {
  const t = useT();
  return (
    <a className={styles.notice} href="https://github.com/liebharc/homr" target="_blank" rel="noopener noreferrer">
      {t('credits.homr')} <span className={shared.visuallyHidden}>({t('credits.newTab')})</span>
    </a>
  );
}
