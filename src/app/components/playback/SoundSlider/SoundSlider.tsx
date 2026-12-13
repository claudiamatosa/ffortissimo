import type { ComponentProps } from 'react';
import { Slider } from '@/design-system/components/forms/Slider/Slider';
import styles from './SoundSlider.module.css';

/** A slider with its name above it. */
export function SoundSlider(props: Omit<ComponentProps<typeof Slider>, 'className'>) {
  return (
    <div className={styles.soundSlider}>
      {/* The slider has the same name for screen readers. */}
      <span aria-hidden="true">{props.label}</span>
      <Slider {...props} />
    </div>
  );
}
