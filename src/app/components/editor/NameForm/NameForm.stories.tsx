import type { Meta, StoryObj } from '@storybook/react-vite';
import { NameForm } from './NameForm';

export default { title: 'App/Editor/NameForm', parameters: { width: 230 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => <NameForm label="Name of the ending" name="Ending 2" onSave={() => {}} onCancel={() => {}} />,
};
