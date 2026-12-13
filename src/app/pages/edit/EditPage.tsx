import { SongShell } from '@/app/components/layout/SongShell/SongShell';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';
import { SMALL_SCREEN, useMediaQuery } from '@/shared/useMediaQuery';
import { BiggerScreenNotice } from './components/layout/BiggerScreenNotice/BiggerScreenNotice';
import { EditorWorkspace } from './components/layout/EditorWorkspace/EditorWorkspace';

export function EditPage() {
  const t = useT();
  const { project } = useOpenProject();
  const isSmall = useMediaQuery(SMALL_SCREEN);
  const title = t('edit.title', { title: project.title });
  if (!isSmall) return <EditorWorkspace title={title} />;
  return (
    <SongShell title={title}>
      <BiggerScreenNotice />
    </SongShell>
  );
}
