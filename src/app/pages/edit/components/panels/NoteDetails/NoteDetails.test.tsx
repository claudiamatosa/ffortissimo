import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen, withTriplet } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { NoteDetails } from './NoteDetails';

const setUp = (over: Parameters<typeof renderWithEditor>[1]) =>
  renderWithEditor((editor) => editor.item && <NoteDetails editor={editor} item={editor.item} />, over);

test.each([
  ['Lower', { midi: 67 }],
  ['Longer', { length: 1440 }],
  ['Later', { start: 1440 }],
  ['Next finger', { finger: 0 }],
])('%s changes the note', async (name, expected) => {
  const { press, changed } = setUp({ selected: 960 });
  await press(name);
  expect(changed()!.notes).toContainEqual(expect.objectContaining(expected));
});

test('goes through the fingers, and back to none', async () => {
  const { score } = sampleOpen();
  const withFinger = (finger: 0 | 2 | 4) => ({
    ...score,
    notes: score.notes.map((n, i) => (i === 0 ? { ...n, finger } : n)),
  });
  const open = setUp({ selected: 0, score: withFinger(0) });
  await open.press('Previous finger');
  expect(open.changed()!.notes[0].finger).toBeUndefined();
  open.unmount();
  const second = setUp({ selected: 0, score: withFinger(2) });
  await second.press('Previous finger');
  expect(second.changed()!.notes[0].finger).toBe(1);
  second.unmount();
  setUp({ selected: 0, score: withFinger(4) });
  expect(screen.getByRole('button', { name: 'Next finger' })).toBeDisabled();
});

test('offers to write a note over a rest', () => {
  const { score } = sampleOpen();
  setUp({ selected: 0, score: { ...score, notes: score.notes.slice(1) } });
  expect(screen.getByRole('heading', { name: 'Rest' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add note' })).toBeInTheDocument();
  expect(screen.queryByText('Pitch')).not.toBeInTheDocument();
});

test('keeps the place and length of a note in a triplet, until the triplet is removed', async () => {
  const { press, changed } = setUp({ selected: 6080, ...withTriplet() });
  expect(
    screen.getByText(
      'This note is part of a triplet, so its length stays as written. If the triplet was read wrongly, remove it.',
    ),
  ).toBeInTheDocument();
  for (const name of ['Earlier', 'Later', 'Shorter', 'Longer'])
    expect(screen.getByRole('button', { name })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Higher' })).toBeEnabled();
  expect(screen.getByText('Eighth')).toBeInTheDocument();
  await press('Remove triplet');
  expect(changed()!.tuplets ?? []).toEqual([]);
});
