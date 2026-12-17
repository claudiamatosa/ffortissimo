import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { writtenOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { MeasureTools } from './MeasureTools';

const setUp = (over: Parameters<typeof writtenOpen>[0] = {}, selected?: number) =>
  renderWithEditor((editor) => <MeasureTools editor={editor} />, { ...writtenOpen(over), selected });

test('adds a measure after the selected one, and at the end without any', async () => {
  const notes = [0, 3840].map((start) => ({ start, length: 960, midi: 72 }));
  const first = setUp({ notes }, 0);
  await first.press('Add bar');
  expect(first.changed()).toMatchObject({ measures: 5, notes: [{ start: 0 }, { start: 7680 }] });
  first.unmount();
  const none = setUp({ notes });
  await none.press('Add bar');
  expect(none.changed()).toMatchObject({ measures: 5, notes: [{ start: 0 }, { start: 3840 }] });
});

test('removes the selected bar, and never the only one', async () => {
  const { press, changed, unmount } = setUp({ notes: [{ start: 3840, length: 960, midi: 72 }] }, 3840);
  await press('Remove bar');
  expect(changed()).toMatchObject({ measures: 3, notes: [] });
  unmount();
  setUp({ measures: 1 });
  expect(screen.getByRole('button', { name: 'Remove bar' })).toBeDisabled();
});

test('stops adding at the longest song', () => {
  setUp({ measures: 209 });
  expect(screen.getByRole('button', { name: 'Add bar' })).toBeDisabled();
});
