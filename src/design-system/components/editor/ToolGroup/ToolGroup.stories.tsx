import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import shared from '@/design-system/shared.module.css';
import { ToolGroup } from './ToolGroup';

const tool = (icon: 'hold' | 'breath' | 'break' | 'staccato' | 'tenuto' | 'accent') => (
  <EditorTool key={icon} surface="dark" icon={icon} label={icon} onClick={() => {}} />
);
const meta = {
  title: 'Design system/Editor/ToolGroup',
  component: ToolGroup,
  args: { label: 'Pauses', children: (['hold', 'breath', 'break'] as const).map(tool) },
  parameters: { width: 240 },
  decorators: [
    (Story) => (
      <div className={shared.toolGroups} style={{ padding: 14, background: 'var(--surface-panel)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ToolGroup>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Three: StoryObj<typeof meta> = { args: { columns: 3 } };
