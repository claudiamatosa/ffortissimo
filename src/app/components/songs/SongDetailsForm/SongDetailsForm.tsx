import { useEffect, useRef } from 'react';
import type { SongDetails } from '@/core/project/types';
import { Button } from '@/design-system/components/actions/Button/Button';
import { TextField } from '@/design-system/components/forms/TextField/TextField';
import { useT } from '@/i18n/useT';
import styles from './SongDetailsForm.module.css';

interface SongDetailsFormProps extends SongDetails {
  onSave: (details: SongDetails) => void;
  onCancel: () => void;
}

/** The name of a song and who it is by. Enter saves and Escape cancels. A song always keeps some name. */
export function SongDetailsForm({ title, composer = '', onSave, onCancel }: SongDetailsFormProps) {
  const t = useT();
  const name = useRef<HTMLInputElement>(null);
  const by = useRef<HTMLInputElement>(null);
  useEffect(() => {
    name.current!.focus();
    name.current!.select();
  }, []);
  const field = { className: styles.field, maxLength: 200, autoComplete: 'off', translate: 'no' } as const;
  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: Escape cancels from either field.
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          title: name.current!.value.trim() || title,
          composer: by.current!.value.trim() || undefined,
        });
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel();
      }}
    >
      <TextField {...field} ref={name} label={t('songs.name')} defaultValue={title} />
      <TextField {...field} ref={by} label={t('songs.column.composer')} defaultValue={composer} />
      <Button appearance="primary" type="submit">
        {t('songs.saveDetails')}
      </Button>
      <Button onClick={onCancel}>{t('action.cancel')}</Button>
    </form>
  );
}
