import { Button } from '@/design-system/components/actions/Button/Button';
import { TextField } from '@/design-system/components/forms/TextField/TextField';
import { useT } from '@/i18n/useT';
import styles from './NameForm.module.css';

interface NameFormProps {
  /** What the name is for, such as "Name of the ending". */
  label: string;
  name: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

/** Gives an ending or an idea a name. Enter saves it, and Escape leaves it as it was. */
export function NameForm({ label, name, onSave, onCancel }: NameFormProps) {
  const t = useT();
  return (
    <form
      className={styles.name}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(String(new FormData(event.currentTarget).get('name')).trim());
      }}
    >
      <TextField
        label={label}
        name="name"
        defaultValue={name}
        maxLength={60}
        autoFocus
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel();
        }}
      />
      <Button appearance="primary" type="submit">
        {t('name.save')}
      </Button>
    </form>
  );
}
