import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { PlayingHelp } from './PlayingHelp';

export default {
  title: 'App/Pages/Practice/Panels/PlayingHelp',
  parameters: { ...IN_SONG, width: 300 },
} satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <PlayingHelp position={0} follow onFollow={() => {}} />
    </InSong>
  ),
};
