import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProjectContext, type ProjectStore } from '@/core/project/projectStore';
import { SaveStatus } from './SaveStatus';

export default { title: 'App/Saving/SaveStatus' } satisfies Meta;

const show = (saving: ProjectStore['saving']): StoryObj => ({
  render: () => (
    <div style={{ padding: 12, background: 'var(--surface-dark-control)', color: 'var(--text-on-dark-secondary)' }}>
      <ProjectContext value={{ saving } as ProjectStore}>
        <SaveStatus />
      </ProjectContext>
    </div>
  ),
});

export const Saved = show('saved');
export const Saving = show('saving');
export const Problem = show('no-space');
