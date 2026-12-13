import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Slider } from './Slider';

export default { title: 'Design system/Forms/Slider', parameters: { width: 280 } } satisfies Meta;

function Working({ surface }: { surface: 'paper' | 'bar' }) {
  const [value, setValue] = useState(40);
  return (
    <div style={{ display: 'flex', padding: 16, background: `var(--surface-${surface})` }}>
      <Slider
        surface={surface}
        label="Volume"
        valueText={`${value}%`}
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}

export const OnPaper: StoryObj = { render: () => <Working surface="paper" /> };
export const OnTheBar: StoryObj = { render: () => <Working surface="bar" /> };
