import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo } from './Logo';

export default { title: 'App/Navigation/Logo', parameters: { width: 320 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ padding: 24, background: 'var(--surface-panel)' }}>
      <Logo />
    </div>
  ),
};
