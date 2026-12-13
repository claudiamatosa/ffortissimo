import type { SavedSong } from '@/core/project/library';
import { useProjectStore } from '@/core/project/projectStore';
import { Button } from '@/design-system/components/actions/Button/Button';
import { Dialog } from '@/design-system/components/feedback/Dialog/Dialog';
import { useT } from '@/i18n/useT';
import { megabytes } from '@/shared/format';
import styles from './CopiesDialog.module.css';

/** Songs to save to a computer, one file at a time: browsers ask about, or stop, several at once. */
export function CopiesDialog({ songs, onClose }: { songs: SavedSong[]; onClose: () => void }) {
  const t = useT();
  const { saveCopy } = useProjectStore();
  return (
    <Dialog
      title={t('copies.dialog')}
      onCancel={onClose}
      actions={
        <Button appearance="primary" onClick={onClose}>
          {t('copies.done')}
        </Button>
      }
      details={
        <ul className={styles.songs}>
          {songs.map(({ id, title, bytes, copy }) => (
            <li key={id}>
              <strong translate="no">{title}</strong>
              <span>{copy ? t('copy.today') : t('copies.size', { size: megabytes(bytes) })}</span>
              <Button onClick={() => void saveCopy(id)} aria-label={t('copies.save', { title })}>
                {t('file.copy')}
              </Button>
            </li>
          ))}
        </ul>
      }
    >
      {t('copies.hint')}
    </Dialog>
  );
}
