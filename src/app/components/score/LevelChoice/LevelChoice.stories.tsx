import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { LevelChoice } from './LevelChoice';

export default { title: 'App/Score/LevelChoice', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <div style={{ height: 220 }}>
        <LevelChoice />
      </div>
    </InSong>
  ),
};
