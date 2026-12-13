import type { Meta, StoryObj } from '@storybook/react-vite';
import { SongDetailsForm } from './SongDetailsForm';

export default { title: 'App/Songs/SongDetailsForm' } satisfies Meta;

export const Default: StoryObj = {
  render: () => <SongDetailsForm title="Northbound" composer="Noor Haddad" onSave={() => {}} onCancel={() => {}} />,
};
export const Narrow: StoryObj = { ...Default, parameters: { width: 320 } };
