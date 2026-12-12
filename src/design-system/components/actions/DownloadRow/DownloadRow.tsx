import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './DownloadRow.module.css';

interface DownloadRowProps {
  label: string;
  /** The label with its format, such as "Cleaned backing WAV". */
  name: string;
  primary?: boolean;
  onClick: () => void;
}

export function DownloadRow({ label, name, primary, onClick }: DownloadRowProps) {
  return (
    <button
      type="button"
      className={cx(styles.downloadRow, primary && styles.primary)}
      aria-label={name}
      onClick={onClick}
    >
      {label}
      <Icon name="download" />
    </button>
  );
}
