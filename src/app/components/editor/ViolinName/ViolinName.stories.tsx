import type { Meta, StoryObj } from '@storybook/react-vite';
import { ViolinName } from './ViolinName';

const meta = {
  title: 'App/Editor/ViolinName',
  component: ViolinName,
  args: { name: 'Violin 1', open: true, muted: false, onOpen: () => {}, onMute: () => {} },
  parameters: { width: 84 },
} satisfies Meta<typeof ViolinName>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Muted: Story = { args: { open: false, muted: true } };
