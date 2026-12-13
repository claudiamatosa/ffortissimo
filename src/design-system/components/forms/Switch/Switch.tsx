import styles from './Switch.module.css';

interface SwitchProps {
  on: boolean;
  /** The ID of the text that names it. */
  labelledBy: string;
  onChange: (on: boolean) => void;
}

/** Turns something on or off. */
export function Switch({ on, labelledBy, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      className={styles.switch}
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
    />
  );
}
