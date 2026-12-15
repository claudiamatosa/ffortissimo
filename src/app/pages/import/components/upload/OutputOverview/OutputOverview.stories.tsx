import type { Meta, StoryObj } from '@storybook/react-vite';
import { OutputOverview } from './OutputOverview';

export default { title: 'Pages/Import/Upload/OutputOverview', parameters: { width: 308 } } satisfies Meta;

export const Default: StoryObj = { render: () => <OutputOverview onCompose={() => {}} /> };
