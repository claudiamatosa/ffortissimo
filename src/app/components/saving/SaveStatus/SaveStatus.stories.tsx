import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Copy } from '@/core/project/types';
import { IN_SONG, InSong } from '@/stories/InSong';
import { SaveStatus } from './SaveStatus';

export default { title: 'App/Saving/SaveStatus', parameters: IN_SONG } satisfies Meta;

const show = (copy?: Copy): StoryObj => ({
  render: () => (
    <div style={{ padding: 12, background: 'var(--surface-dark-control)', color: 'var(--text-on-dark-secondary)' }}>
      <InSong song={{ copy }}>
        <SaveStatus />
      </InSong>
    </div>
  ),
});

export const NoCopy = show();
export const Copied = show({ at: Date.now() });
export const ChangedSince = show({ at: 0, changed: true });
