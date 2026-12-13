import type { Meta, StoryObj } from '@storybook/react-vite';
import { SidePage } from './SidePage';

export default { title: 'App/Layout/SidePage', parameters: { width: 340 } } satisfies Meta;

export const Default: StoryObj = { render: () => <SidePage title="Your music">northbound.mp3</SidePage> };
