import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/design-system/components/actions/Button/Button';
import { MessageBar } from './MessageBar';

export default { title: 'App/Layout/MessageBar', parameters: { width: 1280 } } satisfies Meta;

export const Message: StoryObj = {
  render: () => (
    <MessageBar title="Songs with one clear lead voice work best">For sheet music, use a sharp scan.</MessageBar>
  ),
};
export const WithProgress: StoryObj = {
  render: () => (
    <MessageBar
      title="86%, writing the violin score"
      progress={{ label: 'Overall progress', percent: 86 }}
      action={<Button appearance="on-bar">Cancel</Button>}
    >
      Please keep this tab open until the score is ready.
    </MessageBar>
  ),
};
