import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { SymbolChips } from './SymbolChips';

export default { title: 'Pages/Edit/Panels/SymbolChips', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0} begin={(editor) => editor.setLoudness('f')}>
        {(editor) =>
          editor.item && (
            <div style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}>
              <SymbolChips editor={editor} item={editor.item} />
            </div>
          )
        }
      </WithEditor>
    </InSong>
  ),
};
