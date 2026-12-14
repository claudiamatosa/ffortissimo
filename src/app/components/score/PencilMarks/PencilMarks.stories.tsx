import type { Meta, StoryObj } from '@storybook/react-vite';
import { PencilMarks } from './PencilMarks';

export default { title: 'App/Score/PencilMarks', parameters: { width: 320 } } satisfies Meta;

const ring = [
  { x: 30, y: 50 },
  { x: 60, y: 20 },
  { x: 100, y: 25 },
  { x: 110, y: 60 },
  { x: 60, y: 80 },
  { x: 28, y: 48 },
];
const marks = [
  { mark: { id: 1, colour: 'red' as const }, drawn: { lines: [ring], width: 2.4 } },
  {
    mark: { id: 2, colour: 'blue' as const },
    drawn: { lines: [], words: { x: 130, y: 50, size: 24, text: 'light bow here' }, width: 2.4 },
  },
];

export const Default: StoryObj = {
  render: () => (
    <div style={{ position: 'relative', height: 100 }}>
      <PencilMarks marks={marks} />
    </div>
  ),
};
export const ChosenToRubOut: StoryObj = {
  render: () => (
    <div style={{ position: 'relative', height: 100 }}>
      <PencilMarks marks={marks} chosen={1} />
    </div>
  ),
};
