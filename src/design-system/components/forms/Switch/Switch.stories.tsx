import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Switch } from './Switch';

export default { title: 'Design system/Forms/Switch', parameters: { width: 280 } } satisfies Meta;

function Working({ starts, surface }: { starts: boolean; surface?: 'dark' }) {
  const [on, setOn] = useState(starts);
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        ...(surface && { padding: 16, background: 'var(--surface-panel)', color: 'var(--text-on-dark)' }),
      }}
    >
      <span id="switch-name">Metronome</span>
      <Switch surface={surface} on={on} labelledBy="switch-name" onChange={setOn} />
    </div>
  );
}

export const On: StoryObj = { render: () => <Working starts /> };
export const Off: StoryObj = { render: () => <Working starts={false} /> };
export const OnAndDark: StoryObj = { render: () => <Working surface="dark" starts /> };
export const OffAndDark: StoryObj = { render: () => <Working surface="dark" starts={false} /> };
