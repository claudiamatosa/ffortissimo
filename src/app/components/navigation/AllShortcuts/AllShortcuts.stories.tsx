import type { Meta, StoryObj } from '@storybook/react-vite';
import { AllShortcuts } from './AllShortcuts';

export default { title: 'App/Navigation/AllShortcuts' } satisfies Meta;

export const Default: StoryObj = { render: () => <AllShortcuts onClose={() => {}} /> };
