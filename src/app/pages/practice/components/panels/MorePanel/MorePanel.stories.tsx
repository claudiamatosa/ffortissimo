import type { Meta, StoryObj } from '@storybook/react-vite';
import { IN_SONG, InSong } from '@/stories/InSong';
import { MorePanel } from './MorePanel';

export default { title: 'App/Pages/Practice/Panels/MorePanel', parameters: { ...IN_SONG, width: 390 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <InSong>
      <div style={{ position: 'relative', padding: '200px 14px 14px', background: 'var(--surface-bar)' }}>
        <MorePanel follow onFollow={() => {}} onPencil={() => {}} />
      </div>
    </InSong>
  ),
};
