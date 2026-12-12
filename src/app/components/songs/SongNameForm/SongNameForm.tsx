import { useEffect, useRef } from 'react';
import { Button } from '@/design-system/components/actions/Button/Button';
import { TextField } from '@/design-system/components/forms/TextField/TextField';
import { useT } from '@/i18n/useT';
import styles from './SongNameForm.module.css';

interface SongNameFormProps {
  title: string;
  onSave: (title: string) => void;
  onCancel: () => void;
}

/** Enter saves and Escape cancels. A song always keeps some name. */
export function SongNameForm({ title, onSave, onCancel }: SongNameFormProps) {
  const t = useT();
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current!.focus();
    field.current!.select();
  }, []);
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(field.current!.value.trim() || title);
      }}
    >
      <TextField
        className={styles.field}
        ref={field}
        label={t('songs.name')}
        defaultValue={title}
        maxLength={200}
        autoComplete="off"
        translate="no"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel();
        }}
      />
      <Button appearance="primary" type="submit">
        {t('songs.saveName')}
      </Button>
      <Button onClick={onCancel}>{t('action.cancel')}</Button>
    </form>
  );
}
