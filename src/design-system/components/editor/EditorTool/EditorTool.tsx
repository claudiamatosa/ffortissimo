import type { Ref } from 'react';
import { Icon, type IconName } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './EditorTool.module.css';

type Face = { icon: IconName; text?: undefined } | { icon?: undefined; text: string };

/** Shows an icon, or words that musicians write out, such as "Fine". */
type EditorToolProps = Face & {
  /** Read by screen readers and shown as a tooltip. */
  label: string;
  /** For tools that stay on. Leave it out for tools that act once. */
  selected?: boolean;
  disabled?: boolean;
  /** Draws a border, for buttons that stand apart from a toolbar. */
  outlined?: boolean;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
};

export function EditorTool({ icon, text, label, selected, disabled, outlined, onClick, ref }: EditorToolProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={cx(styles.editorTool, outlined && styles.outlined)}
      aria-label={label}
      title={label}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      {icon ? (
        <Icon name={icon} />
      ) : (
        <span className={styles.words} translate="no">
          {text}
        </span>
      )}
    </button>
  );
}
