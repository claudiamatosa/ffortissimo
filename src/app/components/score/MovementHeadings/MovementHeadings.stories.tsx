import type { Meta, StoryObj } from '@storybook/react-vite';
import { MovementHeadings } from './MovementHeadings';

const meta = {
  title: 'App/Score/MovementHeadings',
  component: MovementHeadings,
  decorators: [(Story) => <div style={{ position: 'relative', height: 200 }}>{Story()}</div>],
} satisfies Meta<typeof MovementHeadings>;
export default meta;

export const TwoMovements: StoryObj<typeof meta> = {
  args: {
    headings: [
      { title: 'I. Allegro', top: 0, left: 16 },
      { title: 'II. Andante', top: 100, left: 16 },
    ],
    measures: [],
  },
};
