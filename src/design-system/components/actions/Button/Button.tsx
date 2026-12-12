import type { ComponentProps } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { type ButtonLook, buttonClass } from './buttonLook';

type ButtonProps = ButtonLook & ComponentProps<'button'>;

export function Button({ appearance, size, icon, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={buttonClass({ appearance, size, className })} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
