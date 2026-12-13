import { useId } from 'react';
import { Switch } from '@/design-system/components/forms/Switch/Switch';
import styles from './SwitchPanel.module.css';

interface SwitchPanelProps {
  title: string;
  hint: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

/** A setting that is on or off, with what it does. */
export function SwitchPanel({ title, hint, on, onChange }: SwitchPanelProps) {
  const id = useId();
  return (
    <section className={styles.switchPanel}>
      <header>
        <h2 id={id}>{title}</h2>
        <Switch on={on} labelledBy={id} onChange={onChange} />
      </header>
      <p>{hint}</p>
    </section>
  );
}
