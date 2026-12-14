import type { Meta, StoryObj } from '@storybook/react-vite';
import { TuneShape } from './TuneShape';

export default { title: 'App/Editor/TuneShape', parameters: { width: 200 } } satisfies Meta;

const notes = [62, 64, 66, 67, 69, 67, 66, 62].map((midi, i) => ({ start: i * 960, length: 960, midi }));
export const Default: StoryObj = { render: () => <TuneShape notes={notes} /> };
