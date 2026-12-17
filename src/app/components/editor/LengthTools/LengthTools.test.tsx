import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { withTriplet } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { LengthTools } from './LengthTools';

const tool = (name: string) => screen.getByRole('button', { name });
const TRIPLET = 'Triplet: 3 in the time of 2';

test('has nothing to change until something is selected', () => {
  renderWithEditor((editor) => <LengthTools editor={editor} />);
  for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
});

test('shows and changes the length of the selected note', async () => {
  const { press, changed } = renderWithEditor((editor) => <LengthTools editor={editor} />, { selected: 0 });
  expect(tool('Crotchet')).toHaveAttribute('aria-pressed', 'true');
  await press('Minim');
  expect(changed()!.notes[0].length).toBe(1920);
});

test('makes a triplet, and takes one away', async () => {
  const { press, changed } = renderWithEditor((editor) => <LengthTools editor={editor} />, { selected: 960 });
  await press(TRIPLET);
  expect(changed()!.tuplets).toEqual([{ start: 960, end: 1920, actual: 3, normal: 2 }]);
});

test('keeps the lengths in a triplet as written', async () => {
  const { press, changed } = renderWithEditor((editor) => <LengthTools editor={editor} />, {
    selected: 5760,
    ...withTriplet(),
  });
  for (const name of ['Semibreve', 'Minim', 'Crotchet', 'Quaver', 'Semiquaver', 'Dotted'])
    expect(tool(name)).toBeDisabled();
  // A triplet eighth is drawn as an eighth.
  expect(tool('Quaver')).toHaveAttribute('aria-pressed', 'true');
  expect(tool(TRIPLET)).toHaveAttribute('aria-pressed', 'true');
  await press(TRIPLET);
  expect(changed()!.tuplets ?? []).toEqual([]);
});
