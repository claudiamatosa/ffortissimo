import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { ExportPanel } from './ExportPanel';

export default { title: 'App/Export/ExportPanel', parameters: { ...IN_SONG, width: 420 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <div style={{ display: 'grid', justifyItems: 'end', padding: 12, background: 'var(--surface-panel)' }}>
        <ExportPanel />
      </div>
    </InSong>
  ),
};
