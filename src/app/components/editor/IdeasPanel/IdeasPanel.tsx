import type { ReactNode } from 'react';
import { EndingCard } from '@/app/components/editor/EndingCard/EndingCard';
import type { EndingList } from '@/app/components/editor/useEndings';
import type { PanelState } from '@/app/components/editor/usePanels';
import { Button } from '@/design-system/components/actions/Button/Button';
import { SidePanel } from '@/design-system/components/navigation/SidePanel/SidePanel';
import { useT } from '@/i18n/useT';
import styles from './IdeasPanel.module.css';

interface IdeasPanelProps {
  endings: EndingList;
  panel?: PanelState;
  /** The tabs that this panel shares with the tools, in place of the name. */
  heading?: ReactNode;
}

/** The endings that were tried, beside the music in Compose. */
export function IdeasPanel({ endings, panel, heading }: IdeasPanelProps) {
  const t = useT();
  const { list, measure, tryAnother, choose, rename, remove, keep } = endings;
  return (
    <SidePanel
      side="left"
      title={t('ideas.title')}
      heading={heading}
      collapse={t('ideas.collapse')}
      expand={t('ideas.expand')}
      {...panel}
    >
      <div className={styles.ideas}>
        {measure !== undefined ? (
          <>
            <h3>{t('endings.from', { measure: measure + 1 })}</h3>
            <ul>
              {list.map((ending) => (
                <li key={ending.id}>
                  <EndingCard
                    ending={ending}
                    onChoose={() => choose(ending)}
                    onRename={(name) => rename(ending, name)}
                    onRemove={() => remove(ending)}
                    onKeep={() => keep(ending)}
                  />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3>{t('endings.title')}</h3>
            <p>{t(tryAnother ? 'endings.hint' : 'endings.hintSelect')}</p>
          </>
        )}
        <Button appearance="outlined-on-dark" disabled={!tryAnother} onClick={tryAnother}>
          {t('endings.try')}
        </Button>
      </div>
    </SidePanel>
  );
}
