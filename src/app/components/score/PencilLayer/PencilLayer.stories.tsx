import type { Meta, StoryObj } from '@storybook/react-vite';
import { usePencil } from '@/app/hooks/usePencil';
import { IN_SONG, InSong } from '@/stories/InSong';
import { PencilLayer } from './PencilLayer';

export default { title: 'App/Score/PencilLayer', parameters: { ...IN_SONG, width: 480 } } satisfies Meta;

const measures = [{ start: 0, end: 3840, left: 0, right: 480, inner: 30, top: 40, gap: 10 }];
const anchors = [0, 960, 1920, 2880].map((start, i) => ({ start, x: 60 + i * 100, top: 50, bottom: 80 }));

function Layer() {
  return <PencilLayer measures={measures} anchors={anchors} pencil={{ ...usePencil(), on: true }} />;
}

export const Writing: StoryObj = {
  render: () => (
    <InSong>
      <div style={{ position: 'relative', height: 160 }}>
        <Layer />
      </div>
    </InSong>
  ),
};
