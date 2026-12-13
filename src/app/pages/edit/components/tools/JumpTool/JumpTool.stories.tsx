import type { Meta, StoryObj } from '@storybook/react-vite';
import { JumpTool } from './JumpTool';

const meta = {
  title: 'Pages/Edit/Tools/JumpTool',
  component: JumpTool,
  args: { kind: 'dc', measure: 11, signs: ['dc-al-fine'], onChoose: () => {} },
  parameters: { width: 300 },
  decorators: [
    (Story) => (
      <div style={{ padding: 14, background: 'var(--surface-panel)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof JumpTool>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
