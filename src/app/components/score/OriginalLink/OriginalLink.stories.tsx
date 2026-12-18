import type { Meta, StoryObj } from '@storybook/react-vite';
import { OriginalLink } from './OriginalLink';

export default { title: 'App/Score/OriginalLink', parameters: { width: 300 } } satisfies Meta;

export const Default: StoryObj = {
  render: () => <OriginalLink link="https://imslp.org/wiki/Minuet_in_G" />,
};

/** Where the heading of the sheet is narrow. */
export const IconOnly: StoryObj = {
  render: () => (
    <div style={{ containerType: 'inline-size', width: 300 }}>
      <OriginalLink link="https://imslp.org/wiki/Minuet_in_G" />
    </div>
  ),
};
