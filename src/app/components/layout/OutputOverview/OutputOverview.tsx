import type { ReactNode } from 'react';
import { InfoNote } from '@/design-system/components/feedback/InfoNote/InfoNote';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './OutputOverview.module.css';

/** What a new song gives, from a recording or from sheet music, with room for notes that only some pages need. */
export function OutputOverview({ source = 'audio', children }: { source?: 'audio' | 'sheet'; children?: ReactNode }) {
  const t = useT();
  const sheet = source === 'sheet';
  return (
    <aside className={styles.overview} aria-labelledby="overview-title">
      <header>
        <p className={shared.eyebrow}>{t('overview.eyebrow')}</p>
        <h2 id="overview-title">{t('overview.title')}</h2>
      </header>
      <section className={cx(shared.panel, styles.deliverable)}>
        <p className={styles.marker}>
          <span className={shared.tile}>
            <Icon name="note" />
          </span>
          01
        </p>
        <h3>{t('overview.score')}</h3>
        <p>{t(sheet ? 'overview.scoreSheet' : 'overview.scoreText')}</p>
      </section>
      <section className={cx(shared.panel, styles.deliverable)}>
        <p className={styles.marker}>
          <span className={cx(shared.tile, shared.greenTile)}>
            <Icon name="wave" />
          </span>
          02
        </p>
        <h3>{t('overview.backing')}</h3>
        <p>{t(sheet ? 'overview.backingSheet' : 'overview.backingText')}</p>
      </section>
      <InfoNote title={t(sheet ? 'overview.noteSheet' : 'overview.note')} heading="h3">
        {t(sheet ? 'overview.noteSheetText' : 'overview.noteText')}
      </InfoNote>
      {children}
    </aside>
  );
}
