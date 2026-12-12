import { buttonClass } from '@/design-system/components/actions/Button/buttonLook';
import { Notice } from '@/design-system/components/feedback/Notice/Notice';
import { useT } from '@/i18n/useT';
import styles from './CrashPage.module.css';

/** A full reload, because whatever broke may still be in memory. */
export function CrashPage() {
  const t = useT();
  return (
    <main className={styles.crash}>
      <Notice
        title={t('failure.failed.title')}
        actions={
          <a className={buttonClass({ appearance: 'primary' })} href="./">
            {t('action.startAgain')}
          </a>
        }
      >
        {t('crash.text')}
      </Notice>
    </main>
  );
}
