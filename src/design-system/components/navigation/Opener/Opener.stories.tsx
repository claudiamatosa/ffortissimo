import type { Meta, StoryObj } from '@storybook/react-vite';
import { Opener } from './Opener';

export default { title: 'Design system/Navigation/Opener', parameters: { width: 420 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', justifyItems: 'end', height: 220, background: 'var(--surface-selected)' }}>
      <Opener name="Filters" button="Filters">
        {() => <p style={{ width: 240 }}>The sheet and the button are one surface.</p>}
      </Opener>
    </div>
  ),
};
