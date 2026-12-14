import { useState } from 'react';
import { NameForm } from '@/app/components/editor/NameForm/NameForm';
import { TuneCard } from '@/app/components/editor/TuneCard/TuneCard';
import type { ListedEnding } from '@/app/components/editor/useEndings';
import { useT } from '@/i18n/useT';

interface EndingCardProps {
  ending: ListedEnding;
  onChoose: () => void;
  onRename: (name: string) => void;
  onRemove: () => void;
  onKeep: () => void;
  onMakeIdea: () => void;
}

/** One ending of a song. Pressing it puts it into the score, and the one that is there can be changed. */
export function EndingCard({ ending, onChoose, onRename, onRemove, onKeep, onMakeIdea }: EndingCardProps) {
  const t = useT();
  const { name, notes, seconds, isChosen } = ending;
  const [isNaming, setNaming] = useState(false);
  if (!isChosen) return <TuneCard name={name} notes={notes} seconds={seconds} onPress={onChoose} />;
  if (isNaming)
    return (
      <NameForm
        label={t('endings.rename.label')}
        name={name}
        onCancel={() => setNaming(false)}
        onSave={(next) => {
          onRename(next);
          setNaming(false);
        }}
      />
    );
  return (
    <TuneCard name={name} notes={notes} seconds={seconds} isChosen>
      <button type="button" onClick={() => setNaming(true)}>
        {t('tune.rename')}
      </button>
      <button type="button" onClick={onRemove}>
        {t('tune.delete')}
      </button>
      <button type="button" aria-label={t('endings.keepOnly', { name })} onClick={onKeep}>
        {t('endings.keep')}
      </button>
      {notes.length > 0 && (
        <button type="button" onClick={onMakeIdea}>
          {t('endings.makeIdea')}
        </button>
      )}
    </TuneCard>
  );
}
