import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppShell } from './AppShell';

export default { title: 'App/Layout/AppShell', parameters: { width: 1280 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <AppShell title="Title of the page" intro="What the page is for.">
      Content
    </AppShell>
  ),
};
