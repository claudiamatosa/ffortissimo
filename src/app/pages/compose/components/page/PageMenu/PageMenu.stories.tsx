import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageMenu } from './PageMenu';

export default { title: 'App/Pages/Compose/Page/PageMenu', parameters: { width: 260 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <PageMenu name="Key" value="D major">
      {() => <p>What can be chosen</p>}
    </PageMenu>
  ),
};
