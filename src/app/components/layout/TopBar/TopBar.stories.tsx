import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo } from '@/app/components/navigation/Logo/Logo';
import { Button } from '@/design-system/components/actions/Button/Button';
import { TopBar } from './TopBar';

export default { title: 'App/Layout/TopBar', parameters: { width: 900 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <TopBar actions={<Button appearance="on-dark">Add a piece</Button>}>
      <Logo />
    </TopBar>
  ),
};
