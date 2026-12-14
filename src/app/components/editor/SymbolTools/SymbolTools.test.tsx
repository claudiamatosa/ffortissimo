import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { SymbolTools } from './SymbolTools';

const isDisabled = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name }).disabled;
const setUp = (over: Parameters<typeof renderWithEditor>[1] = {}) =>
  renderWithEditor((editor) => <SymbolTools editor={editor} />, over);

test.each([
  ['Sharp', { midi: 68, alter: 1 }],
  ['Hold', { marks: ['hold'] }],
  ['pizz., Pluck', { marks: ['pizz'] }],
  ['f, Loud', { loudness: 'f' }],
  ['Slur', { spans: { slur: 960 } }],
])('adds %s to the selected note', async (name, expected) => {
  const { press, changed } = setUp({ selected: 0 });
  await press(name);
  expect(changed()!.notes[0]).toMatchObject(expected);
});

test('offers a rest only what it can have', () => {
  const { score } = sampleOpen();
  setUp({ selected: 0, score: { ...score, notes: score.notes.slice(1), rests: [{ start: 0, length: 960 }] } });
  expect(['Hold', 'Break', 'Breath', 'f, Loud', 'Slur', 'Sharp'].map(isDisabled)).toEqual([
    false,
    false,
    true,
    true,
    true,
    true,
  ]);
});

test('cannot start a slur on the last note, or add anything to nothing', () => {
  setUp({ selected: sampleOpen().score.notes.at(-1)!.start }).unmount();
  setUp();
  for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
});
