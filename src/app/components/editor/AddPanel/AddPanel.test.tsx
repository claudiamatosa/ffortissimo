import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderWithEditor } from '@/test/renderWithEditor';
import { AddPanel } from './AddPanel';

test('is always in one mode, and shows rests while adding them', async () => {
  const { user } = renderWithEditor((editor) => <AddPanel editor={editor} />, { selected: 0 });
  expect(screen.getByRole('radio', { name: 'Select' })).toBeChecked();
  for (const mode of ['Note', 'Rest', 'Select']) {
    await user.click(screen.getByRole('radio', { name: mode }));
    expect(screen.getByRole('radio', { name: mode })).toBeChecked();
    expect(Boolean(screen.queryByRole('button', { name: 'Crotchet rest' }))).toBe(mode === 'Rest');
  }
});

test('has every group of tools', () => {
  renderWithEditor((editor) => <AddPanel editor={editor} />);
  const names = ['Length', 'Pitch', 'Pause', 'Bowing', 'Accents and slurs', 'Loudness', 'Repeats and endings'];
  for (const name of names) expect(screen.getByRole('group', { name })).toBeInTheDocument();
});
