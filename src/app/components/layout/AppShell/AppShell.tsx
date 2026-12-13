import type { ReactNode } from 'react';
import { TopBar } from '@/app/components/layout/TopBar/TopBar';
import { BackToSongs } from '@/app/components/navigation/BackToSongs/BackToSongs';
import { useWindowTitle } from '@/app/hooks/useWindowTitle';
import styles from './AppShell.module.css';

interface AppShellProps {
  title: string;
  /** The title is the name of a song. */
  songTitle?: boolean;
  intro: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

/** Around the pages for adding music, which have no open song. */
export function AppShell({ title, songTitle, intro, actions, children }: AppShellProps) {
  useWindowTitle(title);
  return (
    <div className={styles.shell}>
      <TopBar actions={actions}>
        <div className={styles.name}>
          <BackToSongs />
          <h1 tabIndex={-1} translate={songTitle ? 'no' : undefined}>
            {title}
          </h1>
        </div>
      </TopBar>
      <main id="content" className={styles.main} tabIndex={-1}>
        <p className={styles.intro}>{intro}</p>
        {children}
      </main>
    </div>
  );
}
