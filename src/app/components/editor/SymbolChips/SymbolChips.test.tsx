import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { SymbolChips } from './SymbolChips';

const { score } = sampleOpen();
const full = {
  ...score,
  notes: score.notes.map((n, i) =>
    i === 0
      ? {
          ...n,
          marks: ['hold' as const],
          loudness: 'f' as const,
          finger: 4 as const,
          string: 'D' as const,
          spans: { slur: 960 },
        }
      : n,
  ),
  signs: { 0: ['dc-al-fine' as const] },
};
const setUp = (over: Parameters<typeof renderWithEditor>[1]) =>
  renderWithEditor((editor) => editor.item && <SymbolChips editor={editor} item={editor.item} />, over);

test('is empty for a plain note', () => {
  setUp({ selected: 0 });
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

test.each([
  ['Hold', (s: typeof full) => s.notes[0].marks, undefined],
  ['Loud', (s: typeof full) => s.notes[0].loudness, undefined],
  ['Fourth finger', (s: typeof full) => s.notes[0].finger, undefined],
  ['D string', (s: typeof full) => s.notes[0].string, undefined],
  ['Slur', (s: typeof full) => s.notes[0].spans?.slur, undefined],
  ['D.C. al Fine', (s: typeof full) => s.signs, {}],
])('takes %s away', async (name, read, left) => {
  const { press, changed } = setUp({ selected: 0, score: full });
  await press(`Remove ${name}`);
  expect(read(changed() as typeof full)).toEqual(left);
});

test('separates what is on the note from what is on the measure', () => {
  setUp({ selected: 0, score: full });
  expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['On this note', 'On this measure']);
});
