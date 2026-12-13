import { SidePage } from '@/app/components/layout/SidePage/SidePage';
import { useT } from '@/i18n/useT';
import styles from './OutputOverview.module.css';

const OUTPUTS = [
  { title: 'overview.score', text: 'overview.scoreText' },
  { title: 'overview.backing', text: 'overview.backingText' },
  { title: 'overview.levels', text: 'overview.levelsText' },
] as const;

/** What a new song gives, from a recording or from sheet music. */
export function OutputOverview() {
  const t = useT();
  return (
    <SidePage title={t('overview.title')} className={styles.overview}>
      {OUTPUTS.map(({ title, text }) => (
        <section key={title}>
          <h3>{t(title)}</h3>
          <p>{t(text)}</p>
        </section>
      ))}
    </SidePage>
  );
}
