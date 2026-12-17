import type { ReactNode } from 'react';
import styles from './TickList.module.css';

export interface TickItem {
  id: string;
  label: string;
  /** Below the label, in smaller words. */
  detail?: string;
  /** Shown, but not to be ticked. */
  unavailable?: boolean;
  /** Below a ticked item, such as a choice about it. */
  extra?: ReactNode;
}

interface TickListProps {
  /** Names the list for screen readers. */
  label: string;
  /** The line at the top, which ticks every item, or none. */
  all: string;
  items: TickItem[];
  ticked: string[];
  onChange: (ticked: string[]) => void;
  /** The labels are names, such as song names, which aren't translated. */
  names?: boolean;
}

/** Several things to tick, or all at once. A long list scrolls, with part of the next item showing. */
export function TickList({ label, all, items, ticked, onChange, names }: TickListProps) {
  const open = items.filter(({ unavailable }) => !unavailable).map(({ id }) => id);
  const count = open.filter((id) => ticked.includes(id)).length;
  return (
    <div className={styles.tickList}>
      <label className={styles.all}>
        <input
          type="checkbox"
          ref={(box) => {
            if (box) box.indeterminate = count > 0 && count < open.length;
          }}
          checked={open.length > 0 && count === open.length}
          disabled={open.length === 0}
          onChange={({ target }) => onChange(target.checked ? open : [])}
        />
        {all}
      </label>
      <ul aria-label={label}>
        {items.map(({ id, label: name, detail, unavailable, extra }) => (
          <li key={id}>
            <label className={styles.item}>
              <input
                type="checkbox"
                checked={!unavailable && ticked.includes(id)}
                disabled={unavailable}
                onChange={({ target }) => onChange(target.checked ? [...ticked, id] : ticked.filter((t) => t !== id))}
              />
              <span translate={names ? 'no' : undefined}>{name}</span> {detail && <small>{detail}</small>}
            </label>
            {extra && ticked.includes(id) && <div className={styles.extra}>{extra}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
