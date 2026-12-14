import type { Meta, StoryObj } from '@storybook/react-vite';
import { usePencil } from '@/app/hooks/usePencil';
import { IN_SONG, InSong } from '@/stories/InSong';
import { PencilTools } from './PencilTools';

export default { title: 'App/Score/PencilTools', parameters: { ...IN_SONG, width: 380 } } satisfies Meta;

function Tools({ on }: { on: boolean }) {
  const pencil = usePencil();
  return <PencilTools pencil={{ ...pencil, on }} />;
}

export const Off: StoryObj = {
  render: () => (
    <InSong>
      <Tools on={false} />
    </InSong>
  ),
};
export const On: StoryObj = {
  render: () => (
    <InSong>
      <Tools on />
    </InSong>
  ),
};
