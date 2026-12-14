import { NavLink } from 'react-router';
import { modesFor } from '@/app/modes';
import { songPath } from '@/app/paths';
import { useT } from '@/i18n/useT';
import styles from './ModeTabs.module.css';

/** The ways to work on the same song. */
export function ModeTabs({ songId, written }: { songId: string; written: boolean }) {
  const t = useT();
  return (
    <nav className={styles.modes} aria-label={t('mode.title')}>
      {modesFor({ written }).map(({ page, label }) => (
        <NavLink key={page} to={songPath(songId, page)}>
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}
