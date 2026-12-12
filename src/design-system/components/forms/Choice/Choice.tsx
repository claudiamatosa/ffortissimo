import { useId } from 'react';
import shared from '@/design-system/shared.module.css';
import { cx } from '@/shared/cx';
import styles from './Choice.module.css';

interface ChoiceProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Segments sit side by side; list stacks radio buttons. */
  layout?: 'segments' | 'list';
  className?: string;
}

export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  layout = 'segments',
  className,
}: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className={cx(styles.choice, layout === 'list' ? styles.list : styles.segments, className)}>
      <legend className={shared.visuallyHidden}>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
