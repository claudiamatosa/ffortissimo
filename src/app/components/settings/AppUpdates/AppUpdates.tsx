import { useState } from 'react';
import { checkForUpdate, type UpdateCheck } from '@/core/offline/updates';
import { Button } from '@/design-system/components/actions/Button/Button';
import { useT } from '@/i18n/useT';

/** What is said once checking has found something, or while it goes on. */
const WORDS = {
  checking: 'updates.checking',
  updating: 'updates.checking',
  latest: 'updates.latest',
  offline: 'updates.offline',
  failed: 'updates.failed',
} as const;

/**
 * Updates come by themselves, so this only looks for one now. When there is one, the page opens again in it, which
 * needs no words of its own.
 */
export function AppUpdates() {
  const t = useT();
  const [found, setFound] = useState<UpdateCheck | 'checking'>();
  return (
    <section>
      <h2>{t('updates.title')}</h2>
      <Button
        disabled={found === 'checking' || found === 'updating'}
        onClick={() => {
          setFound('checking');
          void checkForUpdate().then(setFound);
        }}
      >
        {t('updates.check')}
      </Button>
      <p role="status">{found && t(WORDS[found])}</p>
    </section>
  );
}
