import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { SignTools } from './SignTools';

test('adds signs to the whole measure of the selected note', async () => {
  const { press, changed } = renderWithEditor((editor) => <SignTools editor={editor} />, { selected: 20 * 240 });
  await press('End repeat');
  expect(changed()!.signs).toEqual({ 1: ['repeat-end'] });
});

test('shows which signs a measure has, and takes them away', async () => {
  const { score } = sampleOpen();
  const { press, changed } = renderWithEditor((editor) => <SignTools editor={editor} />, {
    selected: 0,
    score: { ...score, signs: { 0: ['segno'] } },
  });
  expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName('Sign (segno)');
  await press('Sign (segno)');
  expect(changed()!.signs).toEqual({});
});

test('needs a measure', () => {
  renderWithEditor((editor) => <SignTools editor={editor} />);
  for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
});
