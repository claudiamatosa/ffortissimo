import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { checkForUpdate } from '@/core/offline/updates';
import { renderInApp } from '@/test/renderInApp';
import { AppUpdates } from './AppUpdates';

vi.mock('@/core/offline/updates', () => ({ checkForUpdate: vi.fn() }));

test.each([
  ['latest', 'This is the latest version.'],
  ['offline', 'I can check once you’re online.'],
  ['failed', 'I couldn’t check this time.'],
] as const)('says what checking found: %s', async (found, words) => {
  vi.mocked(checkForUpdate).mockResolvedValue(found);
  const { user } = renderInApp(<AppUpdates />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  await user.click(screen.getByRole('button', { name: 'Check for updates' }));
  expect(await screen.findByRole('status')).toHaveTextContent(words);
  expect(screen.getByRole('button', { name: 'Check for updates' })).toBeEnabled();
});

test('waits while checking, and while the new version opens', async () => {
  let found: (value: 'updating') => void = () => {};
  vi.mocked(checkForUpdate).mockReturnValue(new Promise((resolve) => (found = resolve)));
  const { user } = renderInApp(<AppUpdates />);
  const button = screen.getByRole('button', { name: 'Check for updates' });
  await user.click(button);
  expect(button).toBeDisabled();
  expect(screen.getByRole('status')).toHaveTextContent('Checking…');
  found('updating');
  await vi.waitFor(() => expect(checkForUpdate).toHaveBeenCalled());
  expect(button).toBeDisabled();
});
