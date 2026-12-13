import { Icon } from '@/design-system/components/icons/Icon/Icon';
import styles from './DownloadRow.module.css';

interface DownloadRowProps {
  label: string;
  /** What kind of file it is, such as "WAV". */
  format: string;
  disabled?: boolean;
  onClick: () => void;
}

/** One file to download. */
export function DownloadRow({ label, format, disabled, onClick }: DownloadRowProps) {
  return (
    <button type="button" className={styles.downloadRow} disabled={disabled} onClick={onClick}>
      {label} <span translate="no">{format}</span>
      <Icon name="download" />
    </button>
  );
}
