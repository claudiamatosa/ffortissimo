import type { Meta, StoryObj } from '@storybook/react-vite';
import { WalkthroughButton } from './WalkthroughButton';

const meta = { title: 'App/Walkthrough/WalkthroughButton', component: WalkthroughButton } satisfies Meta<
  typeof WalkthroughButton
>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
