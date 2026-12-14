import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { PrintDialog } from './PrintDialog';

export default { title: 'App/Export/PrintDialog', parameters: { ...IN_SONG } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <PrintDialog onClose={() => {}} />
    </InSong>
  ),
};
