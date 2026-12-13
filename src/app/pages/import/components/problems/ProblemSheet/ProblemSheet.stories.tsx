import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/design-system/components/actions/Button/Button';
import { ProblemSheet } from './ProblemSheet';

export default { title: 'Pages/Import/Problems/ProblemSheet', parameters: { width: 900 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => (
    <ProblemSheet
      title="We couldn’t find a clear melody"
      actions={<Button appearance="primary">Choose another file</Button>}
    >
      The singing may be too quiet or mixed in with other sounds. Songs with one clear lead voice work best.
    </ProblemSheet>
  ),
};
