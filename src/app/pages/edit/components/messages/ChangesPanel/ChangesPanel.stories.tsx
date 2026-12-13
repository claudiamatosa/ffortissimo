import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { ChangesPanel } from './ChangesPanel';

export default { title: 'Pages/Edit/Messages/ChangesPanel', parameters: { ...IN_SONG, width: 420 } } satisfies Meta;

export const NoChanges: StoryObj = {
  render: () => (
    <InSong>
      <ChangesPanel onShow={() => {}} />
    </InSong>
  ),
};
export const Changed: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0} begin={(editor) => editor.move(1, 0)}>
        {(editor) => <ChangesPanel onShow={editor.select} />}
      </WithEditor>
    </InSong>
  ),
};
