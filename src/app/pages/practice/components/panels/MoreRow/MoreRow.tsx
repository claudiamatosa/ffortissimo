import { Link } from 'react-router';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import styles from './MoreRow.module.css';

interface MoreRowProps {
  name: string;
  /** What is chosen, or what it is for. */
  detail: string;
  /** Goes to another page. Without it, the row is a button. */
  to?: string;
  onClick?: () => void;
}

/** A line in More that opens something else. */
export function MoreRow({ name, detail, to, onClick }: MoreRowProps) {
  const content = (
    <>
      <strong>{name}</strong>
      <span>{detail}</span>
      <Icon name="right" />
    </>
  );
  return to ? (
    <Link to={to} className={styles.row}>
      {content}
    </Link>
  ) : (
    <button type="button" className={styles.row} onClick={onClick}>
      {content}
    </button>
  );
}
