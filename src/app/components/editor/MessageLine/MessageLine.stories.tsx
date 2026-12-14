import type { Meta, StoryObj } from '@storybook/react-vite';
import { MessageLine } from './MessageLine';

export default { title: 'App/Editor/MessageLine', parameters: { width: 690 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <MessageLine text="Note deleted.">
      <button type="button">Undo</button>
    </MessageLine>
  ),
};
