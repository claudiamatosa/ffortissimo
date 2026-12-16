import { type ReactNode, useState } from 'react';
import { EndingCard } from '@/app/components/editor/EndingCard/EndingCard';
import { IdeaCard } from '@/app/components/editor/IdeaCard/IdeaCard';
import type { EndingList } from '@/app/components/editor/useEndings';
import type { IdeaList } from '@/app/components/editor/useIdeas';
import type { PanelState } from '@/app/components/editor/usePanels';
import { Button } from '@/design-system/components/actions/Button/Button';
import { SidePanel } from '@/design-system/components/navigation/SidePanel/SidePanel';
import { useT } from '@/i18n/useT';
import styles from './IdeasPanel.module.css';

interface IdeasPanelProps {
  /** Missing for an imported song, as other endings would change its measures. */
  endings?: EndingList;
  ideas: IdeaList;
  /** Records an idea, and leaves the page as it is. */
  onRecord: () => void;
  panel?: PanelState;
  /** The tabs that this panel shares with the tools, in place of the name. */
  heading?: ReactNode;
}

/** The endings that were tried, and tunes that are kept with the song, beside the music in Compose. */
export function IdeasPanel({ endings, ideas, onRecord, panel, heading }: IdeasPanelProps) {
  const t = useT();
  const [openIdea, setOpenIdea] = useState<number>();
  return (
    <SidePanel
      side="left"
      title={t('ideas.title')}
      heading={heading}
      collapse={t('ideas.collapse')}
      expand={t('ideas.expand')}
      {...panel}
    >
      {endings && (
        <div className={styles.ideas}>
          {endings.measure !== undefined ? (
            <>
              <h3>{t('endings.from', { measure: endings.measure + 1 })}</h3>
              <ul>
                {endings.list.map((ending) => (
                  <li key={ending.id}>
                    <EndingCard
                      ending={ending}
                      onChoose={() => endings.choose(ending)}
                      onRename={(name) => endings.rename(ending, name)}
                      onRemove={() => endings.remove(ending)}
                      onKeep={() => endings.keep(ending)}
                      onMakeIdea={() => endings.makeIdea(ending)}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h3>{t('endings.title')}</h3>
              <p>{t(endings.tryAnother ? 'endings.hint' : 'endings.hintSelect')}</p>
            </>
          )}
          <Button appearance="outlined-on-dark" disabled={!endings.tryAnother} onClick={endings.tryAnother}>
            {t('endings.try')}
          </Button>
        </div>
      )}
      <div className={styles.ideas}>
        <h3>{t('ideas.other')}</h3>
        {ideas.list.length > 0 ? (
          <ul>
            {ideas.list.map((idea) => (
              <li key={idea.id}>
                <IdeaCard
                  idea={idea}
                  measure={ideas.measure + 1}
                  isOpen={openIdea === idea.id}
                  onOpen={(open) => setOpenIdea(open ? idea.id : undefined)}
                  onPlay={() => ideas.toggle(idea)}
                  onPut={() => ideas.put(idea)}
                  onRename={(name) => ideas.rename(idea, name)}
                  onRemove={() => ideas.remove(idea)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('ideas.hint')}</p>
        )}
        <Button appearance="outlined-on-dark" onClick={onRecord}>
          {t('ideas.record')}
        </Button>
        {ideas.keep && (
          <Button appearance="outlined-on-dark" onClick={ideas.keep.now}>
            {t(ideas.keep.from === ideas.keep.to ? 'ideas.keepOne' : 'ideas.keep', {
              from: ideas.keep.from,
              to: ideas.keep.to,
            })}
          </Button>
        )}
      </div>
    </SidePanel>
  );
}
