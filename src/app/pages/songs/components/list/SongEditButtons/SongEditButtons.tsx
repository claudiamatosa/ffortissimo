import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import styles from './SongEditButtons.module.css';

/** Saves or forgets what was typed in the row of a song, in place of the menu. `form` is the form the fields are in. */
export function SongEditButtons({ form, onCancel }: { form: string; onCancel: () => void }) {
  const t = useT();
  return (
    <span className={styles.buttons}>
      <button
        type="submit"
        form={form}
        className={styles.save}
        aria-label={t('songs.saveDetails')}
        title={t('songs.saveDetails')}
      >
        <Icon name="check" />
      </button>
      <button type="button" aria-label={t('action.cancel')} title={t('action.cancel')} onClick={onCancel}>
        <Icon name="close" />
      </button>
    </span>
  );
}
