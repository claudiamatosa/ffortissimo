import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { writtenOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { KeyMenu } from './KeyMenu';

test('lists every key by its signature, and writes the notes as the chosen one does', async () => {
  const notes = [{ start: 0, length: 960, midi: 73, alter: 1 as const }];
  const { user, store } = renderInApp(<KeyMenu />, { open: writtenOpen({ notes }) });
  await user.click(screen.getByRole('button', { name: 'Key, C major' }));
  const keys = screen.getAllByRole('radio').map((r) => r.parentElement!.textContent);
  expect(keys).toHaveLength(17);
  expect(keys.slice(2, 7)).toEqual([
    'C majorno sharps',
    'G major1 sharp',
    'F major1 flat',
    'D major2 sharps',
    'B♭ major2 flats',
  ]);
  await user.click(screen.getByRole('radio', { name: /^D major/ }));
  const [changed] = vi.mocked(store.changeScore).mock.lastCall!;
  expect(changed).toMatchObject({ key: { fifths: 2, tonic: 2 }, notes: [{ start: 0, length: 960, midi: 73 }] });
  expect(changed.notes[0].alter).toBeUndefined();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
});

test('goes to the minor key with the same signature, and stays open to choose another', async () => {
  const { user, store } = renderInApp(<KeyMenu />, { open: writtenOpen() });
  await user.click(screen.getByRole('button', { name: 'Key, C major' }));
  await user.click(screen.getByRole('radio', { name: 'Minor' }));
  expect(vi.mocked(store.changeScore).mock.lastCall![0].key).toMatchObject({ minor: true, tonic: 9, fifths: 0 });
  expect(screen.getByRole('radio', { name: 'Minor' })).toBeInTheDocument();
});
