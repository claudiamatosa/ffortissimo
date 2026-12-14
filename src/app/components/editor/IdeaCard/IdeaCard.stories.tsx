import type { Meta, StoryObj } from '@storybook/react-vite';
import { IdeaCard } from './IdeaCard';

export default { title: 'App/Editor/IdeaCard', parameters: { width: 230 } } satisfies Meta;

const notes = [62, 64, 66, 67, 69, 67, 66, 62].map((midi, i) => ({ start: i * 960, length: 960, midi }));
const idea = { id: 1, name: 'Idea 1', notes, seconds: 12, isPlaying: false };
const doing = { onOpen: () => {}, onPlay: () => {}, onPut: () => {}, onRename: () => {}, onRemove: () => {} };

export const Closed: StoryObj = { render: () => <IdeaCard idea={idea} measure={3} isOpen={false} {...doing} /> };
export const Open: StoryObj = { render: () => <IdeaCard idea={idea} measure={3} isOpen {...doing} /> };
export const Playing: StoryObj = {
  render: () => <IdeaCard idea={{ ...idea, isPlaying: true }} measure={3} isOpen={false} {...doing} />,
};
