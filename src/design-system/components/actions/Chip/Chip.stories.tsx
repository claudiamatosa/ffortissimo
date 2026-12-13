import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip } from './Chip';

const meta = {
  title: 'Design system/Actions/Chip',
  component: Chip,
  args: { label: 'Loud', remove: 'Remove Loud', onRemove: () => {} },
  decorators: [
    (Story) => (
      <div style={{ padding: 14, background: 'var(--surface-panel)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Chip>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Opens: StoryObj<typeof meta> = {
  args: { label: 'Slur', remove: 'Remove Slur', open: 'Change where it starts and ends', onOpen: () => {} },
};
