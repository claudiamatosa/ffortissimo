import type { Meta, StoryObj } from '@storybook/react-vite';
import { Setting } from './Setting';

export default { title: 'App/Playback/Setting', parameters: { width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ padding: '180px 16px 16px', background: 'var(--surface-bar)' }}>
      <Setting name="Speed" value="Adagio, 70">
        <p>The choices are here.</p>
      </Setting>
    </div>
  ),
};
