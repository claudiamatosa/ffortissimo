import { type FormEvent, useState } from 'react';
import { TuneShape } from '@/app/components/editor/TuneShape/TuneShape';
import type { ListedEnding } from '@/app/components/editor/useEndings';
import { Button } from '@/design-system/components/actions/Button/Button';
import { TextField } from '@/design-system/components/forms/TextField/TextField';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { formatTime } from '@/shared/format';
import styles from './EndingCard.module.css';

interface EndingCardProps {
  ending: ListedEnding;
  onChoose: () => void;
  onRename: (name: string) => void;
  onRemove: () => void;
  onKeep: () => void;
}

/** One ending of a song. Pressing it puts it into the score, and the one that is there can be changed. */
export function EndingCard({ ending, onChoose, onRename, onRemove, onKeep }: EndingCardProps) {
  const t = useT();
  const { name, notes, seconds, isChosen } = ending;
  const [isNaming, setNaming] = useState(false);
  const about = (
    <>
      <span className={styles.line}>
        <strong translate="no">{name}</strong>
        <span>{notes.length ? formatTime(seconds) : t('endings.empty')}</span>
      </span>
      {notes.length > 0 && <TuneShape notes={notes} />}
    </>
  );
  if (!isChosen)
    return (
      <button type="button" className={styles.card} onClick={onChoose}>
        {about}
      </button>
    );
  if (isNaming)
    return (
      <form
        className={cx(styles.card, styles.chosen)}
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          onRename(String(new FormData(event.currentTarget).get('name')).trim());
          setNaming(false);
        }}
      >
        <TextField
          label={t('endings.rename.label')}
          name="name"
          defaultValue={name}
          maxLength={60}
          autoFocus
          onKeyDown={(event) => {
            if (event.key === 'Escape') setNaming(false);
          }}
        />
        <Button appearance="primary" type="submit">
          {t('endings.rename.save')}
        </Button>
      </form>
    );
  return (
    <div className={cx(styles.card, styles.chosen)} aria-current="true">
      {about}
      <div className={styles.actions}>
        <button type="button" onClick={() => setNaming(true)}>
          {t('endings.rename')}
        </button>
        <button type="button" onClick={onRemove}>
          {t('endings.delete')}
        </button>
        <button type="button" aria-label={t('endings.keepOnly', { name })} onClick={onKeep}>
          {t('endings.keep')}
        </button>
      </div>
    </div>
  );
}
