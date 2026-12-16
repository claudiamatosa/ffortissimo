import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { withTriplet } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { SelectedPanel } from './SelectedPanel';

const panel = () => screen.getByRole('complementary', { name: 'Selected note' });

test('says what to do when nothing is selected', () => {
  renderWithEditor((editor) => <SelectedPanel editor={editor} />);
  expect(panel()).toHaveTextContent('No note selected Select a note, then drag it or use the tools.');
});

test('names the selected note, and changes it', async () => {
  const { press, changed } = renderWithEditor((editor) => <SelectedPanel editor={editor} />, { selected: 960 });
  expect(panel()).toHaveTextContent('AQuarter noteMeasure 1, beat 2');
  await press('Higher');
  expect(changed()!.notes[1].midi).toBe(71);
});

test('counts the grace notes before a note, and says when it is in a triplet', () => {
  renderWithEditor((editor) => <SelectedPanel editor={editor} />, { selected: 6400, ...withTriplet() });
  expect(panel()).toHaveTextContent('With 1 grace note');
  expect(panel()).toHaveTextContent('Measure 2, beat 3, in a triplet');
});

test('ends with what is shown on the music, as in practice, without following playback', async () => {
  const { user, store } = renderWithEditor((editor) => <SelectedPanel editor={editor} />);
  expect(screen.getByRole('heading', { level: 3, name: 'Show' })).toBeInTheDocument();
  expect(screen.queryByRole('switch', { name: 'Follow the notes' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('switch', { name: 'Note names' }));
  expect(store.changeSettings).toHaveBeenCalledWith({ noteNames: true });
});
