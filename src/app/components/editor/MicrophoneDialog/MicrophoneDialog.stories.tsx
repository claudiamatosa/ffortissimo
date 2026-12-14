import type { Meta, StoryObj } from '@storybook/react-vite';
import { MicrophoneDialog } from './MicrophoneDialog';

export default { title: 'App/Editor/MicrophoneDialog' } satisfies Meta;

export const Default: StoryObj = { render: () => <MicrophoneDialog onConfirm={() => {}} onCancel={() => {}} /> };
