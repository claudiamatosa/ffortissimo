import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { Welcome } from './Welcome';

const sentence = 'Arranging and composing can be done on computers and tablets.';

test('offers to add music, compose and open saved music where there is room to write', async () => {
  const onCompose = vi.fn();
  const { user, store } = renderInApp(<Welcome onCompose={onCompose} />);
  expect(screen.getByRole('link', { name: 'Add music' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Compose a song' }));
  expect(onCompose).toHaveBeenCalledOnce();
  expect(screen.queryByText(sentence)).not.toBeInTheDocument();
  const file = new File(['x'], 'song.ffortissimo');
  await user.upload(screen.getByLabelText('Open saved music'), file);
  expect(store.openFile).toHaveBeenCalledExactlyOnceWith(file);
});

test('opens saved music from the second button where music can’t be written, and says where it can', async () => {
  const { user, store } = renderInApp(<Welcome />);
  expect(screen.queryByRole('button', { name: 'Compose a song' })).not.toBeInTheDocument();
  expect(screen.getByText(sentence)).toBeInTheDocument();
  // After Add music, in the same row.
  const add = screen.getByRole('link', { name: 'Add music' });
  const open = screen.getByLabelText('Open saved music');
  expect(add.parentElement).toContainElement(open);
  const file = new File(['x'], 'song.ffortissimo');
  await user.upload(open, file);
  expect(store.openFile).toHaveBeenCalledExactlyOnceWith(file);
});
