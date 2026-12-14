import type { Meta, StoryObj } from '@storybook/react-vite';
import { useViolins } from '@/app/hooks/useViolins';
import { IN_SONG, InSong } from '@/stories/InSong';
import { duetSong } from '@/test/projects';
import { ViolinNames } from './ViolinNames';

export default { title: 'App/Score/ViolinNames', parameters: { ...IN_SONG, width: 200 } } satisfies Meta;

const measures = [20, 270].map((top, i) => ({
  start: i * 3840,
  end: (i + 1) * 3840,
  left: 0,
  right: 100,
  inner: 0,
  top,
  gap: 9,
  bottom: top + 134,
}));

function Names() {
  return <ViolinNames violins={useViolins()} measures={measures} />;
}

export const TwoLines: StoryObj = {
  render: () => (
    <InSong song={duetSong()}>
      <div style={{ position: 'relative', height: 430, marginLeft: 60 }}>
        <Names />
      </div>
    </InSong>
  ),
};
