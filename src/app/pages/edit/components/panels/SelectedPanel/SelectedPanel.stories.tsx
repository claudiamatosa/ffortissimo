import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { withTriplet } from '@/test/projects';
import { SelectedPanel } from './SelectedPanel';

export default { title: 'Pages/Edit/Panels/SelectedPanel', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const NothingSelected: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor>{(editor) => <SelectedPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};

export const NoteSelected: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={1920}>{(editor) => <SelectedPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};

export const InATriplet: StoryObj = {
  render: () => (
    <InSong song={{ sheet: withTriplet().score }}>
      <WithEditor selected={6400}>{(editor) => <SelectedPanel editor={editor} />}</WithEditor>
    </InSong>
  ),
};

export const Span: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0} begin={(editor) => editor.toggleSpan('crescendo')}>
        {(editor) => <SelectedPanel editor={editor} />}
      </WithEditor>
    </InSong>
  ),
};
