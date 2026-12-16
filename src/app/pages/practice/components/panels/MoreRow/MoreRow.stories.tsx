import type { Meta, StoryObj } from '@storybook/react-vite';
import { MoreRow } from './MoreRow';

const meta = {
  title: 'Pages/Practice/Panels/MoreRow',
  component: MoreRow,
  args: { name: 'Sound', detail: 'Backing' },
  parameters: { width: 366 },
} satisfies Meta<typeof MoreRow>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Quiet: StoryObj<typeof meta> = { args: { name: 'Arrange', detail: 'Needs a bigger screen', quiet: true } };
