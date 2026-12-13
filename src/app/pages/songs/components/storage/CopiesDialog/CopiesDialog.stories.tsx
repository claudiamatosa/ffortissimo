import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProjectContext, type ProjectStore } from '@/core/project/projectStore';
import { savedSongs } from '@/test/songs';
import { CopiesDialog } from './CopiesDialog';

export default { title: 'Pages/Songs/Storage/CopiesDialog' } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <ProjectContext value={{ saveCopy: async () => {} } as Partial<ProjectStore> as ProjectStore}>
      <CopiesDialog
        songs={savedSongs().map((song, i) => (i ? song : { ...song, copy: { at: Date.now() } }))}
        onClose={() => {}}
      />
    </ProjectContext>
  ),
};
