import type { IconName } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './Button.module.css';

export interface ButtonLook {
  appearance?: 'primary' | 'secondary';
  size?: 'default' | 'large';
  icon?: IconName;
  className?: string;
}

/** Shared by everything that looks like a button. */
export const buttonClass = ({ appearance = 'secondary', size = 'default', className }: ButtonLook) =>
  cx(
    styles.button,
    appearance === 'primary' ? styles.primary : styles.secondary,
    size === 'large' && styles.large,
    className,
  );
