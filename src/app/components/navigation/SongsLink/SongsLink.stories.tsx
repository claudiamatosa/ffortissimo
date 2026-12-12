import type { Meta, StoryObj } from '@storybook/react-vite';
import shell from '@/app/components/layout/AppShell/AppShell.module.css';
import { SongsLink } from './SongsLink';

const meta = {
  title: 'App/Navigation/SongsLink',
  parameters: { width: 224 },
  render: () => (
    <div className={shell.sidebar}>
      <SongsLink />
    </div>
  ),
} satisfies Meta;
export default meta;

export const Elsewhere: StoryObj = {};
export const Current: StoryObj = { parameters: { path: '/songs' } };
