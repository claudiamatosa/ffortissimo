import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Switch } from './Switch';

export default { title: 'Design system/Forms/Switch', parameters: { width: 280 } } satisfies Meta;

function Working({ starts }: { starts: boolean }) {
  const [on, setOn] = useState(starts);
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span id="switch-name">Metronome</span>
      <Switch on={on} labelledBy="switch-name" onChange={setOn} />
    </div>
  );
}

export const On: StoryObj = { render: () => <Working starts /> };
export const Off: StoryObj = { render: () => <Working starts={false} /> };
