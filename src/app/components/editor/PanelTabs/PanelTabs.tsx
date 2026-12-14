import { Choice } from '@/design-system/components/forms/Choice/Choice';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import styles from './PanelTabs.module.css';

export type PanelTab = 'add' | 'ideas';

/** In Compose, the tools and the ideas take turns on the left, so that the music keeps its width. */
export function PanelTabs({ tab, onChange }: { tab: PanelTab; onChange: (tab: PanelTab) => void }) {
  const t = useT();
  return (
    <div className={styles.tabs}>
      <h2 className={shared.visuallyHidden}>{t(`${tab}.title`)}</h2>
      <Choice
        surface="dark"
        label={t('panel.left')}
        options={[
          { value: 'add', label: t('add.title') },
          { value: 'ideas', label: t('ideas.title') },
        ]}
        value={tab}
        onChange={onChange}
      />
    </div>
  );
}
