import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { SoundPanel } from './SoundPanel';

export default { title: 'App/Playback/SoundPanel', parameters: { ...IN_SONG, width: 274 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <SoundPanel />
    </InSong>
  ),
};
