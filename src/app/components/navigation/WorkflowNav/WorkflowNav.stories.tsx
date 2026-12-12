import type { Meta, StoryObj } from '@storybook/react-vite';
import shell from '@/app/components/layout/AppShell/AppShell.module.css';
import { ProjectContext, type ProjectStore } from '@/core/project/projectStore';
import { WorkflowNav } from './WorkflowNav';

const meta = {
  title: 'App/Navigation/WorkflowNav',
  parameters: { width: 224 },
  render: (_, { parameters }) => (
    <ProjectContext value={{ open: parameters.song && { project: { id: parameters.song } } } as ProjectStore}>
      <div className={shell.sidebar}>
        <WorkflowNav />
      </div>
    </ProjectContext>
  ),
} satisfies Meta;
export default meta;

export const BeforeThereIsASong: StoryObj = {};
export const Editing: StoryObj = { parameters: { song: 'a', path: '/songs/a/edit' } };
