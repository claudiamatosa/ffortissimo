import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { SpanDetails } from './SpanDetails';

export default { title: 'Pages/Edit/Panels/SpanDetails', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0} begin={(editor) => editor.toggleSpan('slur')}>
        {(editor) =>
          editor.note?.spans && (
            <div style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}>
              <SpanDetails editor={editor} note={editor.note} span="slur" />
            </div>
          )
        }
      </WithEditor>
    </InSong>
  ),
};
