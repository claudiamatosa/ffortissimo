import type { Meta, StoryObj } from '@storybook/react-vite';
import shared from '@/design-system/shared.module.css';
import { RecordButton } from './RecordButton';

export default {
  title: 'Design system/Actions/RecordButton',
} satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <div className={shared.actions}>
      <RecordButton recording={false} aria-label="Record" />
      <RecordButton recording count={3} aria-label="Stop recording" />
      <RecordButton recording aria-label="Stop recording" />
    </div>
  ),
};
