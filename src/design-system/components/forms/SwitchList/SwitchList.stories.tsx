import type { Meta, StoryObj } from '@storybook/react-vite';
import { SwitchList } from './SwitchList';

export default { title: 'Design system/Forms/SwitchList', parameters: { width: 280 } } satisfies Meta;

const switches = [
  { name: 'Strings', on: true, onChange: () => {} },
  { name: 'Finger numbers', on: false, onChange: () => {} },
];

export const OnPaper: StoryObj = { render: () => <SwitchList switches={switches} /> };
export const OnDark: StoryObj = {
  render: () => (
    <div style={{ padding: 14, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }}>
      <SwitchList surface="dark" switches={switches} />
    </div>
  ),
};
