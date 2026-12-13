import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { ReadyPanel } from './ReadyPanel';

export default { title: 'App/Pages/Ready/Panels/ReadyPanel', parameters: { ...IN_SONG, width: 340 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <ReadyPanel listening="both" onListen={() => {}} />
    </InSong>
  ),
};
