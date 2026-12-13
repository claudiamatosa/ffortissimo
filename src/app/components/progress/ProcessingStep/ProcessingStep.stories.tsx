import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProcessingStep } from './ProcessingStep';

export default { title: 'App/Progress/ProcessingStep', parameters: { width: 320 } } satisfies Meta;

export const EveryState: StoryObj = {
  render: () => (
    <ol style={{ background: 'var(--surface-panel)' }}>
      <ProcessingStep step="tools" state="done" />
      <ProcessingStep step="separate" state="current" fraction={0.5} seconds={198} />
      <ProcessingStep step="notes" state="waiting" />
      <ProcessingStep step="notes" state="stopped" />
      <ProcessingStep step="score" state="not-started" />
    </ol>
  ),
};
