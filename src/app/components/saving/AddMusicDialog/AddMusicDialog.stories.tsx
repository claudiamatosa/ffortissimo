import type { Meta, StoryObj } from '@storybook/react-vite';
import { AddMusicDialog } from './AddMusicDialog';

export default { title: 'App/Saving/AddMusicDialog' } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <AddMusicDialog
      music={{
        savedAt: new Date(2026, 11, 14).getTime(),
        pieces: [
          { id: 'green', title: 'Greensleeves', state: 'new' },
          { id: 'water', title: 'The Water Is Wide', state: 'new' },
          { id: 'idea', title: 'Idea for a bridge', state: 'new' },
          { id: 'minuet', title: 'Minuet in G', state: 'differs' },
          { id: 'ode', title: 'Ode to Joy', state: 'same' },
        ],
      }}
      onAdd={async () => ({ added: 0, failed: false })}
      onCancel={() => {}}
    />
  ),
};
