import type { Meta, StoryObj } from '@storybook/react-vite';

import { ProjectContext, type ProjectStore } from '@/core/project/projectStore';
import { savedSongs } from '@/test/songs';
import { AboutSongs } from './AboutSongs';

export default { title: 'App/Pages/Songs/Storage/AboutSongs', parameters: { width: 560 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <ProjectContext value={{} as ProjectStore}>
      <div
        style={{
          display: 'grid',
          justifyItems: 'end',
          height: 400,
          background: 'var(--surface-dark-control)',
          color: 'white',
        }}
      >
        <AboutSongs songs={savedSongs()} />
      </div>
    </ProjectContext>
  ),
};
