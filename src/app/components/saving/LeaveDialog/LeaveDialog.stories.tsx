import type { Meta, StoryObj } from '@storybook/react-vite';
import { LeaveDialog } from './LeaveDialog';

export default { title: 'App/Saving/LeaveDialog' } satisfies Meta;

export const Default: StoryObj = {
  render: () => <LeaveDialog onStay={() => {}} onLeave={() => {}} onSave={() => {}} />,
};
