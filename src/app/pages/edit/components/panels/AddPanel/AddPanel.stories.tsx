import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { AddPanel } from './AddPanel';

export default { title: 'Pages/Edit/Panels/AddPanel', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const NothingSelected: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor>{(editor) => <AddPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};

export const NoteSelected: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0}>{(editor) => <AddPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};

export const AddingARest: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor begin={(editor) => editor.startAdding('rest')}>{(editor) => <AddPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};
