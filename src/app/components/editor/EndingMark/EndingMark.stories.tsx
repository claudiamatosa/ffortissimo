import type { Meta, StoryObj } from '@storybook/react-vite';
import { EndingMark } from './EndingMark';

export default { title: 'App/Editor/EndingMark' } satisfies Meta;

const measure = { start: 0, end: 3840, left: 20, inner: 20, right: 400, top: 80, gap: 10 };
export const Default: StoryObj = {
  render: () => (
    <div style={{ position: 'relative', height: 140 }}>
      <EndingMark at={0} name="Ending 2" measures={[measure]} />
    </div>
  ),
};
