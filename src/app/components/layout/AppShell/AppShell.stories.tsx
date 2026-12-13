import type { Meta, StoryObj } from '@storybook/react-vite';
import { MessageBar } from '@/app/components/layout/MessageBar/MessageBar';
import { SidePage } from '@/app/components/layout/SidePage/SidePage';
import { AppShell } from './AppShell';

export default { title: 'App/Layout/AppShell', parameters: { width: 1280 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <AppShell
      title="Title of the page"
      panel={<SidePage title="Panel">Beside the sheet.</SidePage>}
      bar={<MessageBar title="What is going on">More about it.</MessageBar>}
    >
      Content
    </AppShell>
  ),
};
