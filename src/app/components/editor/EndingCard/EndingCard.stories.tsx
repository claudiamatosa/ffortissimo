import type { Meta, StoryObj } from '@storybook/react-vite';
import { EndingCard } from './EndingCard';

export default { title: 'App/Editor/EndingCard', parameters: { width: 230 } } satisfies Meta;

const notes = [62, 64, 66, 67, 69, 67, 66, 62].map((midi, i) => ({ start: i * 960, length: 960, midi }));
const ending = { id: 2, name: 'Ending 2', notes, seconds: 8, isChosen: false };
const doing = { onChoose: () => {}, onRename: () => {}, onRemove: () => {}, onKeep: () => {}, onMakeIdea: () => {} };

export const Other: StoryObj = { render: () => <EndingCard ending={ending} {...doing} /> };
export const InTheScore: StoryObj = { render: () => <EndingCard ending={{ ...ending, isChosen: true }} {...doing} /> };
export const Empty: StoryObj = {
  render: () => <EndingCard ending={{ ...ending, notes: [], isChosen: true }} {...doing} />,
};
