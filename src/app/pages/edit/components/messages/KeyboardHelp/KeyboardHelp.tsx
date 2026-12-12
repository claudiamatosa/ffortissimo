import { useT } from '@/i18n/useT';
import styles from './KeyboardHelp.module.css';

const KEYS = [
  ['← →', 'panel.keyChoose'],
  ['↑ ↓', 'panel.keyPitch'],
  ['Alt ← →', 'panel.keyTime'],
  ['Delete', 'panel.keyDelete'],
] as const;

export function KeyboardHelp() {
  const t = useT();
  return (
    <dl className={styles.keyboardHelp}>
      {KEYS.map(([keys, action]) => (
        <div key={keys}>
          <dt translate="no">{keys}</dt>
          <dd>{t(action)}</dd>
        </div>
      ))}
    </dl>
  );
}
