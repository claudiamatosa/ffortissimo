import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScoreSheet } from './ScoreSheet';

const meta = {
  title: 'App/Score/ScoreSheet',
  component: ScoreSheet,
  args: { label: 'Full score', title: 'Winter Song', start: 'Beginner', end: '8 measures', children: 'The music' },
  parameters: { width: 800 },
} satisfies Meta<typeof ScoreSheet>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
