import type { Meta, StoryObj } from '@storybook/react-vite';
import { usePencil } from '@/app/hooks/usePencil';
import { IN_SONG, InSong } from '@/stories/InSong';
import { PencilSurface } from './PencilSurface';

export default { title: 'App/Score/PencilSurface', parameters: { ...IN_SONG, width: 480 } } satisfies Meta;

const rows = [{ start: 0, end: 3840, left: 0, right: 480, top: 40, gap: 10, notes: [{ start: 0, x: 60, y: 60 }] }];

function Surface() {
  return <PencilSurface pencil={usePencil()} rows={rows} drawn={[]} />;
}

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <div style={{ position: 'relative', height: 160 }}>
        <Surface />
      </div>
    </InSong>
  ),
};
