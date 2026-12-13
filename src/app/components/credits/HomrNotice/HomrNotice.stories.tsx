import type { Meta, StoryObj } from '@storybook/react-vite';
import { HomrNotice } from './HomrNotice';

export default { title: 'App/Credits/HomrNotice', parameters: { width: 340 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ padding: 16, background: 'var(--surface-panel)' }}>
      <HomrNotice />
    </div>
  ),
};
