import { useId } from 'react';
import styles from './SwitchPanel.module.css';

interface SwitchPanelProps {
  title: string;
  hint: string;
  on: boolean;
  /** What the switch says now, such as "ON". */
  state: string;
  onChange: (on: boolean) => void;
}

/** A setting that is on or off, with what it does. */
export function SwitchPanel({ title, hint, on, state, onChange }: SwitchPanelProps) {
  const id = useId();
  return (
    <section className={styles.switchPanel}>
      <header>
        <h2 id={id}>{title}</h2>
        <button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={() => onChange(!on)}>
          {state}
        </button>
      </header>
      <p>{hint}</p>
    </section>
  );
}
