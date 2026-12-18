import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@/design-system/components/actions/Button/Button';
import { WalkthroughStep } from './WalkthroughStep';

const meta = {
  title: 'Design system/Feedback/WalkthroughStep',
  component: WalkthroughStep,
  args: {
    counter: 'Practice · 1 of 5',
    title: 'Playing along',
    children:
      'Pressing play lets you follow the notes while you play. You can also change the speed and repeat specific parts. As for what plays with you, there’s the backing, a metronome, both or neither.',
    close: 'End the walkthrough',
    onClose: () => {},
    actions: (
      <>
        <Button>Back</Button>
        <Button appearance="primary">Next</Button>
      </>
    ),
  },
} satisfies Meta<typeof WalkthroughStep>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
export const BesideAPart: StoryObj<typeof meta> = { args: { target: { top: 40, left: 40, width: 240, height: 120 } } };
export const BeforeTheFirstStop: StoryObj<typeof meta> = {
  args: {
    counter: undefined,
    close: undefined,
    title: 'For students',
    children: 'To help you get started, I’ll show you an example song, starting with Practice.',
    actions: (
      <>
        <Button>Not now</Button>
        <Button appearance="primary">Start</Button>
      </>
    ),
  },
};
