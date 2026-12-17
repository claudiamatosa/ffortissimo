import type { Meta, StoryObj } from '@storybook/react-vite';
import { WalkthroughButton } from '@/app/components/walkthrough/WalkthroughButton/WalkthroughButton';
import { WalkthroughGuide } from './WalkthroughGuide';

const meta = {
  title: 'App/Walkthrough/WalkthroughGuide',
  component: WalkthroughGuide,
  args: { children: <WalkthroughButton /> },
} satisfies Meta<typeof WalkthroughGuide>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
