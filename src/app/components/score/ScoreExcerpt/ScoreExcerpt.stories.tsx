import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleOpen } from '@/test/projects';
import { ScoreExcerpt } from './ScoreExcerpt';

export default { title: 'App/Score/ScoreExcerpt', parameters: { width: 360 } } satisfies Meta;

const { score } = sampleOpen();
const whole = () => score;

export const Default: StoryObj = { render: () => <ScoreExcerpt score={whole} lines={3} /> };
