import type { Meta, StoryObj } from '@storybook/react-vite';
import { TuneCard } from './TuneCard';

export default { title: 'App/Editor/TuneCard', parameters: { width: 230 } } satisfies Meta;

const notes = [62, 64, 66, 67, 69, 67, 66, 62].map((midi, i) => ({ start: i * 960, length: 960, midi }));

export const Default: StoryObj = {
  render: () => <TuneCard name="Idea 1" notes={notes} seconds={6} onPress={() => {}} />,
};
