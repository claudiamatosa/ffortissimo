import { AppShell } from '@/app/components/layout/AppShell/AppShell';
import { useSongRename } from '@/app/hooks/useSongRename';
import { useOpenProject } from '@/core/project/projectStore';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { BackingPanel } from './components/backing/BackingPanel/BackingPanel';
import { ScorePanel } from './components/score/ScorePanel/ScorePanel';

export function ReviewPage() {
  const t = useT();
  const { project, fromSheet } = useOpenProject();
  const { title } = project;
  const { renameButton, renameForm } = useSongRename();

  return (
    <AppShell
      withSong
      breadcrumb={title}
      songCrumb
      eyebrow={t('review.eyebrow')}
      title={title}
      songTitle
      titleForm={renameForm}
      titleActions={renameButton}
      intro={t(fromSheet ? 'review.sheetIntro' : 'review.intro')}
    >
      <div className={cx(shared.columns, shared.reviewColumns)}>
        <ScorePanel />
        <BackingPanel />
      </div>
    </AppShell>
  );
}
