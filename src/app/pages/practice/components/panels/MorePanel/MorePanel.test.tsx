import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { duetOpen, sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { MorePanel } from './MorePanel';

test('has what the bar of a phone has no room for', async () => {
  const onPencil = vi.fn();
  const { user, path, store } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={onPencil} />, {
    open: sampleOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('switch', { name: 'Beat marker' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^Sound/ }));
  expect(screen.getByRole('heading', { name: 'Sound' })).toHaveFocus();
  expect(screen.getByRole('slider', { name: 'Violin volume' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Back to More' }));
  await user.click(screen.getByRole('button', { name: /^Level/ }));
  await user.click(screen.getByRole('radio', { name: 'Expert' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ difficulty: 'Expert' });
  await user.click(screen.getByRole('button', { name: 'Back to More' }));
  await user.click(screen.getByRole('button', { name: /^Pencil/ }));
  expect(onPencil).toHaveBeenCalledOnce();
  // Out of the way of the music.
  expect(screen.queryByRole('switch', { name: 'Beat marker' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('link', { name: /^Compose/ })).toHaveAttribute('href', '/songs/winter/compose');
  await user.click(screen.getByRole('link', { name: /^Arrange/ }));
  expect(path()).toBe('/songs/winter/edit');
});

test('shows one of two violins at a time on a phone', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const { user, store } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={vi.fn()} />, {
    open: duetOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('radio', { name: 'Violin 1' })).toBeChecked();
  expect(screen.queryByRole('radio', { name: 'Both' })).toBeNull();
  await user.click(screen.getByRole('radio', { name: 'Violin 2' }));
  // A computer still shows both of them.
  expect(store.changeSettings).toHaveBeenLastCalledWith({ violin: 2 });
  expect(screen.getByRole('link', { name: /^Compose/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^Sound/ }));
  await user.click(screen.getByRole('switch', { name: 'Violin 1' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ muted: [1] });
  vi.unstubAllGlobals();
});
