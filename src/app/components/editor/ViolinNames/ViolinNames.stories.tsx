import type { Meta, StoryObj } from '@storybook/react-vite';
import { useViolins } from '@/app/components/editor/useViolins';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { duetSong } from '@/test/projects';
import { ViolinNames } from './ViolinNames';

export default { title: 'App/Editor/ViolinNames', parameters: { ...IN_SONG, width: 200 } } satisfies Meta;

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

function Names({ editor }: { editor: Parameters<typeof useViolins>[0] }) {
  return <ViolinNames violins={useViolins(editor)} measures={measures} />;
}

export const TwoLines: StoryObj = {
  render: () => (
    <InSong song={duetSong()}>
      <div style={{ position: 'relative', height: 430, marginLeft: 60 }}>
        <WithEditor>{(editor) => <Names editor={editor} />}</WithEditor>
      </div>
    </InSong>
  ),
};
