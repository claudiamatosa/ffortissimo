import type { Meta, StoryObj } from '@storybook/react-vite';
import { PanelTabs } from './PanelTabs';

export default { title: 'App/Editor/PanelTabs' } satisfies Meta;

export const Default: StoryObj = { render: () => <PanelTabs tab="ideas" onChange={() => {}} /> };
