import type { Meta, StoryObj } from '@storybook/react-vite';
import { BlankScore } from './BlankScore';

export default { title: 'Pages/Processing/Progress/BlankScore', parameters: { width: 900 } } satisfies Meta;

export const Started: StoryObj = { render: () => <BlankScore title="Northbound" percent={11} /> };
export const NearlyDone: StoryObj = { render: () => <BlankScore title="Northbound" percent={86} /> };
