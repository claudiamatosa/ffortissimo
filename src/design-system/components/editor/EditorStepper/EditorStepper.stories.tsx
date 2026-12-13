import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditorStepper } from './EditorStepper';

const meta = {
  title: 'Design system/Editor/EditorStepper',
  component: EditorStepper,
  args: {
    label: 'Pitch',
    value: 'B4',
    less: { icon: 'down', label: 'Lower', onClick: () => {} },
    more: { icon: 'up', label: 'Higher', onClick: () => {} },
    surface: 'dark',
  },
  parameters: { width: 260 },
  decorators: [
    (Story, { args }) => (
      <div style={{ padding: 14, background: args.surface === 'dark' ? 'var(--surface-panel)' : undefined }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EditorStepper>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Stacked: StoryObj<typeof meta> = {
  args: { label: 'Starts on', value: 'Measure 6, beat 1', stacked: true },
};
export const OnPaper: StoryObj<typeof meta> = { args: { surface: 'paper' } };
