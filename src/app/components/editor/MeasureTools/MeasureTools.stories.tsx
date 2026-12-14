import type { Meta, StoryObj } from '@storybook/react-vite';
import shared from '@/design-system/shared.module.css';
import { IN_SONG, InSong } from '@/stories/InSong';
import { WithEditor } from '@/stories/WithEditor';
import { MeasureTools } from './MeasureTools';

export default { title: 'App/Editor/MeasureTools', parameters: { ...IN_SONG, width: 260 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <WithEditor>
        {(editor) => (
          <div style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}>
            <div className={shared.toolGroups}>
              <MeasureTools editor={editor} />
            </div>
          </div>
        )}
      </WithEditor>
    </InSong>
  ),
};
