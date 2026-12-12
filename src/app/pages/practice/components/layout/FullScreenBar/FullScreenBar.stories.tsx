import type { Meta, StoryObj } from '@storybook/react-vite';
import { FullScreenBar } from './FullScreenBar';

export default { title: 'Pages/Practice/Layout/FullScreenBar', parameters: { width: 834 } } satisfies Meta;

export const Default: StoryObj = { render: () => <FullScreenBar title="Northbound" onClose={() => {}} /> };
/** A long name is cut at the end. */
export const LongName: StoryObj = {
  parameters: { width: 320 },
  render: () => <FullScreenBar title="Concerto in B minor for violin and piano, first movement" onClose={() => {}} />,
};
