import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppUpdates } from './AppUpdates';

export default { title: 'App/Settings/AppUpdates', parameters: { width: 500 } } satisfies Meta;

export const Default: StoryObj = { render: () => <AppUpdates /> };
