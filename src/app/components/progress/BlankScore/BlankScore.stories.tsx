import type { Meta, StoryObj } from '@storybook/react-vite';
import { BlankScore } from './BlankScore';

export default { title: 'App/Progress/BlankScore', parameters: { width: 900 } } satisfies Meta;

export const Started: StoryObj = { render: () => <BlankScore heading={<p>Northbound</p>} percent={11} /> };
export const NearlyDone: StoryObj = { render: () => <BlankScore heading={<p>Northbound</p>} percent={86} /> };
