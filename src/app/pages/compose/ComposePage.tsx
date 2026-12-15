import { Navigate } from 'react-router';
import { BiggerScreenNotice } from '@/app/components/editor/BiggerScreenNotice/BiggerScreenNotice';
import { EditorWorkspace } from '@/app/components/editor/EditorWorkspace/EditorWorkspace';
import { SongShell } from '@/app/components/layout/SongShell/SongShell';
import { songPath } from '@/app/paths';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';
import { SMALL_SCREEN, useMediaQuery } from '@/shared/useMediaQuery';
import { KeyMenu } from './components/page/KeyMenu/KeyMenu';
import { MeterMenu } from './components/page/MeterMenu/MeterMenu';

/** Writes a song from an empty page. Others have their measures from a recording or a file, and are arranged. */
export function ComposePage() {
  const t = useT();
  const { project, written } = useOpenProject();
  const isSmall = useMediaQuery(SMALL_SCREEN);
  const title = t('compose.title', { title: project.title });
  if (!written) return <Navigate to={songPath(project.id, 'edit')} replace />;
  if (isSmall)
    return (
      <SongShell title={title} bare>
        <BiggerScreenNotice title={t('compose.small.title')} />
      </SongShell>
    );
  return (
    <EditorWorkspace
      composing
      title={title}
      label={t('mode.compose')}
      start={
        <>
          <KeyMenu />
          <MeterMenu />
        </>
      }
    />
  );
}
