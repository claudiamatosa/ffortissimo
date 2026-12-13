import type { Meta, StoryObj } from '@storybook/react-vite';
import shared from '@/design-system/shared.module.css';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { LengthTools } from './LengthTools';

export default { title: 'Pages/Edit/Tools/LengthTools', parameters: { ...IN_SONG, width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor selected={0}>
        {(editor) => (
          <div
            className={shared.toolGroups}
            style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}
          >
            <LengthTools editor={editor} />
          </div>
        )}
      </WithEditor>
    </InSong>
  ),
};
