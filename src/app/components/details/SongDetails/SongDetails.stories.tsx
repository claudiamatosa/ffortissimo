import type { Meta, StoryObj } from '@storybook/react-vite';
import { SongDetails } from './SongDetails';

export default {
  title: 'App/Details/SongDetails',
  parameters: { width: 760 },
} satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ background: 'var(--surface-paper)', padding: 24 }}>
      <SongDetails details={{ title: 'Northbound' }} onChange={() => {}} />
    </div>
  ),
};

export const Filled: StoryObj = {
  render: () => (
    <div style={{ background: 'var(--surface-paper)', padding: 24 }}>
      <SongDetails
        details={{ title: 'Minuet in G', composer: 'C. Petzold', link: 'https://imslp.org/wiki/Minuet_in_G' }}
        onChange={() => {}}
      />
    </div>
  ),
};
