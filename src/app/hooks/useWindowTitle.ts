import { useEffect } from 'react';
import { useT } from '@/i18n/useT';

/** Names the window, or the tab, after the page. */
export function useWindowTitle(page: string) {
  const t = useT();
  useEffect(() => {
    document.title = t('app.pageTitle', { page, app: 'Counterpoint' });
  }, [page, t]);
}
