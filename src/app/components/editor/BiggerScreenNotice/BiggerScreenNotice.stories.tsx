import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { BiggerScreenNotice } from './BiggerScreenNotice';

export default { title: 'App/Editor/BiggerScreenNotice', parameters: { ...IN_SONG, width: 382 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <BiggerScreenNotice />
    </InSong>
  ),
};
