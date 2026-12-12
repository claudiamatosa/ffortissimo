import { useEffect, useRef } from 'react';
import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import { useT } from '@/i18n/useT';
import styles from './FullScreenBar.module.css';

/** Above the score on the full screen: the name of the piece, and the way back. */
export function FullScreenBar({ title, onClose }: { title: string; onClose: () => void }) {
  const t = useT();
  const name = useRef<HTMLHeadingElement>(null);
  // As on every page, so that screen readers start from its name.
  useEffect(() => name.current?.focus({ preventScroll: true }), []);
  return (
    <header className={styles.bar}>
      <h1 ref={name} tabIndex={-1} className={styles.name} translate="no">
        {title}
      </h1>
      <EditorTool outlined icon="close" label={t('practice.closeFullScreen')} onClick={onClose} />
    </header>
  );
}
