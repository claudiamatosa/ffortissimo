import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToolCredits } from './ToolCredits';

export default { title: 'App/Credits/ToolCredits', parameters: { width: 308 } } satisfies Meta;

export const Default: StoryObj = { render: () => <ToolCredits /> };
