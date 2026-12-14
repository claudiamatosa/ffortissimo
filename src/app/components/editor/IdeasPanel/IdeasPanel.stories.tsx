import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EndingList } from '@/app/components/editor/useEndings';
import type { IdeaList } from '@/app/components/editor/useIdeas';
import { IdeasPanel } from './IdeasPanel';

export default { title: 'App/Editor/IdeasPanel', parameters: { width: 300 } } satisfies Meta;

const notes = [62, 64, 66, 67, 69, 67, 66, 62].map((midi, i) => ({ start: i * 960, length: 960, midi }));
const endings = (over: Partial<EndingList>): EndingList => ({
  list: [],
  chosen: undefined,
  measure: undefined,
  tryAnother: () => {},
  choose: () => true,
  rename: () => {},
  remove: () => true,
  keep: () => true,
  makeIdea: () => true,
  ...over,
});

const ideas = (over: Partial<IdeaList> = {}): IdeaList => ({
  list: [],
  measure: 0,
  stop: () => {},
  toggle: () => {},
  put: () => {},
  rename: () => {},
  remove: () => {},
  keep: undefined,
  ...over,
});

export const WithoutEndings: StoryObj = {
  render: () => <IdeasPanel endings={endings({ tryAnother: undefined })} ideas={ideas()} onRecord={() => {}} />,
};
export const TwoEndings: StoryObj = {
  render: () => (
    <IdeasPanel
      onRecord={() => {}}
      ideas={ideas({
        list: [{ id: 1, name: 'Idea 1', notes, seconds: 6, isPlaying: false }],
        keep: { from: 3, to: 4, now: () => {} },
      })}
      endings={endings({
        measure: 2,
        list: [
          { id: 1, name: 'Ending 1', notes, seconds: 6, isChosen: false },
          { id: 2, name: 'Ending 2', notes: notes.toReversed(), seconds: 8, isChosen: true },
        ],
      })}
    />
  ),
};
