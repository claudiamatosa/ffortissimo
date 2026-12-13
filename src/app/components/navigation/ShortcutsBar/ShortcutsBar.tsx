import { type ReactNode, useState } from 'react';
import { AllShortcuts } from '@/app/components/navigation/AllShortcuts/AllShortcuts';
import { useShortcutSetting } from '@/app/hooks/useShortcuts';
import { useT } from '@/i18n/useT';
import styles from './ShortcutsBar.module.css';

export interface Shortcut {
  keys: string;
  does: string;
}

/** The line at the bottom: the shortcuts of this page, and something about what is open. Phones have no keys. */
export function ShortcutsBar({ shortcuts, children }: { shortcuts: Shortcut[]; children?: ReactNode }) {
  const t = useT();
  const [on] = useShortcutSetting();
  const [showing, setShowing] = useState(false);
  return (
    <footer className={styles.bar}>
      {on && (
        <dl className={styles.shortcuts} aria-label={t('shortcuts.title')}>
          {shortcuts.map(({ keys, does }) => (
            <div key={keys}>
              <dt>
                <kbd>{keys}</kbd>
              </dt>
              <dd>{does}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.about}>{children}</div>
      <button type="button" className={styles.all} onClick={() => setShowing(true)}>
        {t('shortcuts.all')}
      </button>
      {showing && <AllShortcuts onClose={() => setShowing(false)} />}
    </footer>
  );
}
