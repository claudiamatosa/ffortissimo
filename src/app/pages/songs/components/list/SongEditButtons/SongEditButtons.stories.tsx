import type { Meta, StoryObj } from '@storybook/react-vite';
import { SongEditButtons } from './SongEditButtons';

export default { title: 'App/Pages/Songs/List/SongEditButtons' } satisfies Meta;

export const Default: StoryObj = { render: () => <SongEditButtons form="details" onCancel={() => {}} /> };
