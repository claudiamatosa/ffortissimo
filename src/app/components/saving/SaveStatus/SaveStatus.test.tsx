import { screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { SaveStatus } from './SaveStatus';

afterEach(() => void vi.useRealTimers());

test.each([
  ['saved', 'Only in this browser'],
  ['saving', 'Saving…'],
  ['no-space', 'Not saved'],
  ['blocked', 'Not saved'],
] as const)('says "%s" in words, beside the way to save a copy', async (saving, text) => {
  const { user, store } = renderInApp(<SaveStatus />, { open: sampleOpen(), saving });
  expect(screen.getByText(text)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Save a copy' }));
  expect(store.saveFile).toHaveBeenCalledOnce();
});

test.each([
  [{ at: new Date(2026, 5, 10, 8).getTime() }, 'Copy saved today'],
  [{ at: new Date(2026, 5, 9, 23).getTime() }, 'Copy saved yesterday'],
  [{ at: new Date(2026, 5, 1).getTime() }, 'Copy saved on June 1'],
  [{ at: new Date(2026, 5, 10, 8).getTime(), changed: true }, 'Changed since the last copy'],
])('says when the last copy was saved, or that it is out of date', (copy, text) => {
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12), toFake: ['Date'] });
  renderInApp(<SaveStatus />, { open: sampleOpen({ copy }) });
  expect(screen.getByText(text)).toBeInTheDocument();
});

test('says nothing about the example of a walkthrough, which is kept nowhere', () => {
  renderInApp(<SaveStatus />, { open: sampleOpen({ id: 'example' }) });
  expect(screen.queryByTestId('save-status')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Save a copy' })).not.toBeInTheDocument();
});
