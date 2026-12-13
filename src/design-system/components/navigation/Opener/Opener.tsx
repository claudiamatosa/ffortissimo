import { type ReactNode, type Ref, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/shared/cx';
import styles from './Opener.module.css';

interface OpenerProps {
  /** Names the button and the sheet for screen readers. */
  name: string;
  button: ReactNode;
  buttonClass?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  sheetClass?: string;
  /** What opens. `close` is for choices that finish it. */
  children: (close: () => void) => ReactNode;
}

/** Kept clear at the top and the bottom of the window, where pages have bars. In pixels. */
const EDGE = 68;

/**
 * A button that grows into a sheet: the two share one surface, with no gap. The sheet opens above the button where
 * there is no room below.
 */
export function Opener({ name, button, buttonClass, buttonRef, sheetClass, children }: OpenerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const [room, setRoom] = useState<number>();
  const whole = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLFieldSetElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const { top, bottom } = whole.current!.getBoundingClientRect();
    const height = sheet.current!.scrollHeight;
    const below = window.innerHeight - bottom - EDGE;
    const isAbove = height > below && top - EDGE > below;
    setAbove(isAbove);
    setRoom(isAbove ? top - EDGE : below);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const pressed = (event: PointerEvent) => {
      if (!whole.current!.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', pressed);
    return () => document.removeEventListener('pointerdown', pressed);
  }, [open]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/noNoninteractiveElementInteractions: Escape closes it from anything inside.
    <div
      ref={whole}
      className={cx(styles.opener, open && styles.open, above && styles.above)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpen(false);
        whole.current!.querySelector('button')!.focus();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={cx(styles.button, buttonClass)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={typeof button === 'string' ? undefined : name}
        onClick={() => setOpen(!open)}
      >
        {button}
      </button>
      {open && (
        <fieldset
          ref={sheet}
          id={id}
          className={cx(styles.sheet, sheetClass)}
          style={{ maxHeight: room }}
          aria-label={name}
        >
          {children(() => setOpen(false))}
        </fieldset>
      )}
    </div>
  );
}
