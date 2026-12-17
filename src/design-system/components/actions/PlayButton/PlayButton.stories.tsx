import type { Meta, StoryObj } from '@storybook/react-vite';
import shared from '@/design-system/shared.module.css';
import { PlayButton } from './PlayButton';

export default { title: 'Design system/Actions/PlayButton' } satisfies Meta;

const all = (surface: 'score' | 'backing') => (
  <div className={shared.actions}>
    <PlayButton surface={surface} playing={false} aria-label="Play" />
    <PlayButton surface={surface} playing aria-label="Pause" />
    <PlayButton surface={surface} playing={false} disabled aria-label="Play" />
  </div>
);

export const Score: StoryObj = { render: () => all('score') };
export const Backing: StoryObj = { render: () => all('backing') };

/** While one bar is counted before the music: the beat, in place of the icon. */
export const Counting: StoryObj = {
  render: () => <PlayButton surface="score" playing={false} count={3} aria-label="Stop the count, 3 of 4" />,
};
