import type { Meta, StoryObj } from '@storybook/react-vite';
import { PeekingSheets } from './PeekingSheets';

export default { title: 'App/Pages/Songs/Welcome/PeekingSheets', parameters: { width: 1200 } } satisfies Meta;

/** Above a bar, as on the first page. */
export const Default: StoryObj = {
  render: () => (
    <div style={{ position: 'relative', marginTop: 120, height: 80, background: 'var(--surface-bar)' }}>
      <PeekingSheets />
    </div>
  ),
};
