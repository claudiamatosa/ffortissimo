import type { Meta, StoryObj } from '@storybook/react-vite';
import { NoteProgress } from './NoteProgress';

export default { title: 'Design system/Feedback/NoteProgress' } satisfies Meta;

export const Opening: StoryObj = {
  render: () => (
    <div style={{ padding: 40, background: 'var(--background-app)' }}>
      <NoteProgress label="Reading the file…" />
    </div>
  ),
};
