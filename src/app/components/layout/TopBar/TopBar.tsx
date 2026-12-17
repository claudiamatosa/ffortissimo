import type { ReactNode } from 'react';
import { useT } from '@/i18n/useT';
import styles from './TopBar.module.css';

/** The address after # belongs to the pages, so the link moves focus itself. */
function skipToContent(event: { preventDefault: () => void }) {
  event.preventDefault();
  document.getElementById('content')!.focus();
}

/** Always at the top: what is open on the left, and what can be done on the right. */
export function TopBar({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  const t = useT();
  return (
    <header className={styles.topBar} data-colours="dark">
      {/* biome-ignore lint/a11y/useValidAnchor: it goes to a place on this page, but the router owns the address. */}
      <a className={styles.skipLink} href="#content" onClick={skipToContent}>
        {t('app.skip')}
      </a>
      {children}
      <div className={styles.actions}>{actions}</div>
    </header>
  );
}
