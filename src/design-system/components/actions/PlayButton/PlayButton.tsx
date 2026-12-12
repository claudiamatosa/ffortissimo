import type { ButtonHTMLAttributes } from 'react';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './PlayButton.module.css';

interface PlayButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'type'> {
  /** Where it sits, as named in Figma. */
  surface: 'score' | 'backing';
  playing: boolean;
  /** What pressing it does now, such as "Pause". */
  'aria-label': string;
}

export function PlayButton({ surface, playing, ...rest }: PlayButtonProps) {
  return (
    <button type="button" className={cx(styles.playButton, surface === 'backing' && styles.backing)} {...rest}>
      <Icon name={playing ? 'pause' : 'play'} />
    </button>
  );
}
