import type { ReactNode } from 'react';
import { ExportPanel } from '@/app/components/export/ExportPanel/ExportPanel';
import { TopBar } from '@/app/components/layout/TopBar/TopBar';
import { BackToSongs } from '@/app/components/navigation/BackToSongs/BackToSongs';
import { ModeTabs } from '@/app/components/navigation/ModeTabs/ModeTabs';
import { type Shortcut, ShortcutsBar } from '@/app/components/navigation/ShortcutsBar/ShortcutsBar';
import { UndoRedo } from '@/app/components/navigation/UndoRedo/UndoRedo';
import { SaveProblem } from '@/app/components/saving/SaveProblem/SaveProblem';
import { SaveStatus } from '@/app/components/saving/SaveStatus/SaveStatus';
import { useWindowTitle } from '@/app/hooks/useWindowTitle';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';
import styles from './SongShell.module.css';

interface SongShellProps {
  /** Names the page for screen readers and the window. The bar shows only the song. */
  title: string;
  /** Before undo, such as the button for the full screen. */
  actions?: ReactNode;
  /** A new song has nothing to undo yet, and its page leads to the modes itself. */
  isNew?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  shortcuts?: Shortcut[];
  /** The playback bar. */
  bar?: ReactNode;
  children: ReactNode;
}

/** What every mode of a song has around it. The page never scrolls; the music and the panels do. */
export function SongShell({ title, actions, isNew, onUndo, onRedo, shortcuts = [], bar, children }: SongShellProps) {
  const t = useT();
  const { project, written } = useOpenProject();
  useWindowTitle(title);
  const undo = { keys: t('shortcuts.undoKeys'), does: t('shortcuts.undo') };
  return (
    <div className={styles.shell}>
      <TopBar
        actions={
          <>
            {actions}
            {!isNew && <UndoRedo onUndo={onUndo} onRedo={onRedo} />}
            <ExportPanel />
          </>
        }
      >
        <div className={styles.name}>
          <BackToSongs />
          <h1 tabIndex={-1} aria-label={title}>
            <span translate="no">{project.title}</span>
          </h1>
        </div>
        {!isNew && <ModeTabs songId={project.id} written={written} />}
      </TopBar>
      <main id="content" className={styles.main} tabIndex={-1}>
        <SaveProblem />
        {children}
      </main>
      {bar}
      <ShortcutsBar shortcuts={isNew ? shortcuts : [...shortcuts, undo]}>
        <SaveStatus />
      </ShortcutsBar>
    </div>
  );
}
