import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EndingList } from '@/app/components/editor/useEndings';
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
  ...over,
});

export const WithoutEndings: StoryObj = { render: () => <IdeasPanel endings={endings({ tryAnother: undefined })} /> };
export const TwoEndings: StoryObj = {
  render: () => (
    <IdeasPanel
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
