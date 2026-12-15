import { SidePage } from '@/app/components/layout/SidePage/SidePage';
import { Button } from '@/design-system/components/actions/Button/Button';
import { useT } from '@/i18n/useT';
import styles from './OutputOverview.module.css';

const OUTPUTS = [
  { title: 'overview.score', text: 'overview.scoreText' },
  { title: 'overview.backing', text: 'overview.backingText' },
  { title: 'overview.levels', text: 'overview.levelsText' },
] as const;

/** What a new song gives, from a recording or from sheet music, and the way to write one instead. Phones show none of it. */
export function OutputOverview({ onCompose }: { onCompose: () => void }) {
  const t = useT();
  return (
    <SidePage title={t('overview.title')} className={styles.overview}>
      {OUTPUTS.map(({ title, text }) => (
        <section key={title}>
          <h3>{t(title)}</h3>
          <p>{t(text)}</p>
        </section>
      ))}
      <section className={styles.compose}>
        <h3>{t('overview.composeTitle')}</h3>
        <p>{t('overview.composeText')}</p>
        <Button appearance="quiet" className={styles.button} onClick={onCompose}>
          {t('overview.compose')}
        </Button>
      </section>
    </SidePage>
  );
}
