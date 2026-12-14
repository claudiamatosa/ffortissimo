import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { writtenOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { NoteTools } from './NoteTools';

test('writes the letter that is pressed, or a rest', async () => {
  const { user, press, changed } = renderWithEditor(
    (editor) => (
      <>
        <button type="button" onClick={() => editor.startAdding('note')}>
          Start
        </button>
        <NoteTools editor={editor} />
      </>
    ),
    writtenOpen(),
  );
  expect(
    screen
      .getAllByRole('button')
      .slice(1, 8)
      .map((b) => b.textContent),
  ).toEqual([...'CDEFGAB']);
  await press('Start');
  await press('Write D');
  expect(changed()!.notes).toEqual([expect.objectContaining({ start: 0, length: 960, midi: 74 })]);
  await user.click(screen.getByRole('button', { name: 'Write a rest' }));
  expect(changed()!.rests).toEqual([{ start: 960, length: 960 }]);
});
