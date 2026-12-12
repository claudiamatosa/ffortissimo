import { type ComponentProps, useId } from 'react';
import { cx } from '@/shared/cx';
import styles from './TextField.module.css';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className' | 'type'> & {
  label: string;
  className?: string;
};

export function TextField({ label, className, ...rest }: TextFieldProps) {
  const id = useId();
  return (
    <div className={cx(styles.textField, className)}>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...rest} />
    </div>
  );
}
