import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Recording } from '@/app/components/editor/useRecording';
import { RecordingMessage } from './RecordingMessage';

export default { title: 'App/Editor/RecordingMessage', parameters: { width: 690 } } satisfies Meta;

const recording = (over: Partial<Recording>) =>
  ({ phase: 'off', start: () => {}, stop: () => {}, dismiss: () => {}, ...over }) as Recording;
const written = {
  idea: undefined,
  count: 12,
  style: 'easy',
  hasSound: true,
  changeStyle: () => {},
  deleteSound: () => {},
} as const;

export const Written: StoryObj = {
  render: () => <RecordingMessage recording={recording({ written })} onUndo={() => {}} />,
};
export const NothingHeard: StoryObj = {
  render: () => <RecordingMessage recording={recording({ problem: 'nothing' })} onUndo={() => {}} />,
};
