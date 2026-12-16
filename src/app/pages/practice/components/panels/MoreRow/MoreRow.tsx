import { Link } from 'react-router';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './MoreRow.module.css';

interface MoreRowProps {
  name: string;
  /** What is chosen, or what it is for. */
  detail: string;
  /** Goes to another page. Without it, the row is a button. */
  to?: string;
  onClick?: () => void;
  /** Less to look at, for what can't be done here, such as a page that needs a bigger screen. */
  quiet?: boolean;
}

/** A line in More that opens something else. */
export function MoreRow({ name, detail, to, onClick, quiet }: MoreRowProps) {
  const className = cx(styles.row, quiet && styles.quiet);
  const content = (
    <>
      <strong>{name}</strong>
      <span>{detail}</span>
      <Icon name="right" />
    </>
  );
  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  );
}
