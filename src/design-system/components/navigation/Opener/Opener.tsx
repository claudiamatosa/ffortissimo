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
  className?: string;
  /** Opens above its button, and as wide, as the settings on the playback bar do. */
  up?: boolean;
  /** What opens. `close` is for choices that finish it. */
  children: (close: () => void) => ReactNode;
}

/** Kept clear at the top and the bottom of the window, where pages have bars. In pixels. */
const EDGE = 68;

/**
 * A button that grows into a sheet: the two share one surface, with no gap. The sheet opens above the button where
 * there is no room below.
 */
export function Opener({
  name,
  button,
  buttonClass,
  buttonRef,
  sheetClass,
  className,
  up = false,
  children,
}: OpenerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(up);
  const [room, setRoom] = useState<number>();
  const whole = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLFieldSetElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const { top, bottom } = whole.current!.getBoundingClientRect();
    const height = sheet.current!.scrollHeight;
    const below = window.innerHeight - bottom - EDGE;
    const isAbove = up || (height > below && top - EDGE > below);
    setAbove(isAbove);
    setRoom(isAbove ? top - EDGE : below);
  }, [open, up]);

  useEffect(() => {
    if (!open) return;
    const pressed = (event: PointerEvent) => {
      if (!whole.current!.contains(event.target as Node)) setOpen(false);
    };
    // On the whole page, because Safari gives a pressed button no focus, and first, so that nothing else closes too.
    const escaped = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpen(false);
      whole.current!.querySelector('button')!.focus();
    };
    document.addEventListener('pointerdown', pressed);
    document.addEventListener('keydown', escaped, true);
    return () => {
      document.removeEventListener('pointerdown', pressed);
      document.removeEventListener('keydown', escaped, true);
    };
  }, [open]);

  return (
    <div
      ref={whole}
      className={cx(styles.opener, up && styles.up, open && styles.open, above && styles.above, className)}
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
