import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { EditorWorkspace } from './EditorWorkspace';

export default { title: 'App/Editor/EditorWorkspace', parameters: { ...IN_SONG, width: 1300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <EditorWorkspace label="Arrange" title="Arrange Winter Song" />
    </InSong>
  ),
};
