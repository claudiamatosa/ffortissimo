import { useState } from 'react';
import { NameForm } from '@/app/components/editor/NameForm/NameForm';
import { TuneCard } from '@/app/components/editor/TuneCard/TuneCard';
import type { ListedIdea } from '@/app/components/editor/useIdeas';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';

interface IdeaCardProps {
  idea: ListedIdea;
  /** The measure it would be put in at, counted from 1. */
  measure: number;
  isOpen: boolean;
  onOpen: (open: boolean) => void;
  onPlay: () => void;
  onPut: () => void;
  onRename: (name: string) => void;
  onRemove: () => void;
}

/** A tune that is kept with a song. It can be played at once, and pressing it shows what else can be done. */
export function IdeaCard({ idea, measure, isOpen, onOpen, onPlay, onPut, onRename, onRemove }: IdeaCardProps) {
  const t = useT();
  const { name, notes, seconds, isPlaying } = idea;
  const [isNaming, setNaming] = useState(false);
  if (isNaming)
    return (
      <NameForm
        label={t('ideas.rename.label')}
        name={name}
        onCancel={() => setNaming(false)}
        onSave={(next) => {
          onRename(next);
          setNaming(false);
        }}
      />
    );
  return (
    <TuneCard
      name={name}
      notes={notes}
      seconds={seconds}
      isOpen={isOpen}
      onPress={() => onOpen(!isOpen)}
      end={
        <button type="button" aria-label={t(isPlaying ? 'ideas.stop' : 'ideas.play', { name })} onClick={onPlay}>
          <Icon name={isPlaying ? 'pause' : 'play'} />
        </button>
      }
    >
      {isOpen && (
        <>
          <button type="button" onClick={onPut}>
            {t('ideas.put', { measure })}
          </button>
          <button type="button" onClick={() => setNaming(true)}>
            {t('tune.rename')}
          </button>
          <button type="button" onClick={onRemove}>
            {t('tune.delete')}
          </button>
        </>
      )}
    </TuneCard>
  );
}
