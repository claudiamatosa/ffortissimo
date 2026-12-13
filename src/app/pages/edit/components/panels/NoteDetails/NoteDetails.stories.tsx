import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { NoteDetails } from './NoteDetails';

export default { title: 'Pages/Edit/Panels/NoteDetails', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0}>
        {(editor) =>
          editor.item && (
            <div style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}>
              <NoteDetails editor={editor} item={editor.item} />
            </div>
          )
        }
      </WithEditor>
    </InSong>
  ),
};
