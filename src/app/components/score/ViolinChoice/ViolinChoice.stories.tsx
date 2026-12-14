import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { type Shown, ViolinChoice } from './ViolinChoice';

const meta = {
  title: 'App/Score/ViolinChoice',
  component: ViolinChoice,
  args: { value: 'both', onChange: () => {} },
  parameters: { width: 366 },
} satisfies Meta<typeof ViolinChoice>;
export default meta;
type Story = StoryObj<typeof meta>;

function Working(props: Parameters<typeof ViolinChoice>[0]) {
  const [value, setValue] = useState<Shown>(props.value);
  return <ViolinChoice {...props} value={value} onChange={setValue} />;
}

export const OnPaper: Story = { render: (args) => <Working {...args} /> };

export const OnDark: Story = {
  args: { surface: 'dark' },
  parameters: { width: 232, backgrounds: { value: 'dark' } },
  render: (args) => <Working {...args} />,
};

export const OnAPhone: Story = { args: { value: 1, withBoth: false }, render: (args) => <Working {...args} /> };
