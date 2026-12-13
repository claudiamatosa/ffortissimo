import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { ChangeList } from './ChangeList';

export default { title: 'Pages/Edit/Messages/ChangeList', parameters: { ...IN_SONG, width: 360 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0} begin={(editor) => editor.move(1, 0)}>
        {(editor) => <ChangeList onShow={editor.select} />}
      </WithEditor>
    </InSong>
  ),
};
