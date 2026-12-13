import type { IconName } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './Button.module.css';

export interface ButtonLook {
  /** 'on-dark' and 'quiet' are for the green and the pink. 'danger' is for what can't be undone. */
  appearance?: 'primary' | 'secondary' | 'on-dark' | 'quiet' | 'danger';
  size?: 'default' | 'large';
  icon?: IconName;
  className?: string;
}

const LOOKS = {
  primary: styles.primary,
  secondary: styles.secondary,
  'on-dark': styles.onDark,
  quiet: styles.quiet,
  danger: styles.danger,
};

/** Shared by everything that looks like a button. */
export const buttonClass = ({ appearance = 'secondary', size = 'default', className }: ButtonLook) =>
  cx(styles.button, LOOKS[appearance], size === 'large' && styles.large, className);
