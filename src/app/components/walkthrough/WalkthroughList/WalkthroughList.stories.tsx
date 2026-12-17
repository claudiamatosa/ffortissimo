import type { Meta, StoryObj } from '@storybook/react-vite';
import { WalkthroughList } from './WalkthroughList';

const meta = {
  title: 'App/Walkthrough/WalkthroughList',
  component: WalkthroughList,
  args: { onChoose: () => {} },
  parameters: { width: 332 },
} satisfies Meta<typeof WalkthroughList>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
