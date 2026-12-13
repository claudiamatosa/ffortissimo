import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { savedSong } from '@/test/songs';
import { CopiesReminder } from './CopiesReminder';

const DAY = 86_400_000;
const now = new Date(2026, 11, 20, 12).getTime();
beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ now, toFake: ['Date'] });
});
afterEach(() => void vi.useRealTimers());

const old = savedSong({ addedAt: now - 8 * DAY });
const recent = savedSong({ id: 'new', title: 'Northbound', addedAt: now - DAY });
const copied = savedSong({ id: 'safe', title: 'Minuet', addedAt: now - 30 * DAY, copy: { at: now - 9 * DAY } });

test('reminds when a song has been only in this browser for a week', () => {
  const { unmount } = renderInApp(<CopiesReminder songs={[old, recent, copied]} />);
  expect(screen.getByRole('status')).toHaveTextContent('2 songs are only in this browser');
  unmount();
  renderInApp(<CopiesReminder songs={[recent, copied]} />);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('leaves it for a month after "Not now"', async () => {
  const { user, unmount } = renderInApp(<CopiesReminder songs={[old]} />);
  expect(screen.getByRole('status')).toHaveTextContent('1 song is only in this browser');
  await user.click(screen.getByRole('button', { name: 'Not now' }));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  unmount();
  vi.setSystemTime(now + 29 * DAY);
  const again = renderInApp(<CopiesReminder songs={[old]} />);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  again.unmount();
  vi.setSystemTime(now + 31 * DAY);
  renderInApp(<CopiesReminder songs={[old]} />);
  expect(screen.getByRole('status')).toBeInTheDocument();
});

test('saves the songs that are chosen, one at a time', async () => {
  const { user, store } = renderInApp(<CopiesReminder songs={[old, recent, copied]} />);
  await user.click(screen.getByRole('button', { name: 'Choose songs to save' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Save songs to your computer' }));
  expect(dialog.getAllByRole('listitem')).toHaveLength(2);
  await user.click(dialog.getByRole('button', { name: 'Save a copy of Northbound' }));
  expect(store.saveCopy).toHaveBeenCalledExactlyOnceWith('new');
  await user.click(dialog.getByRole('button', { name: 'Done' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('works where the browser keeps no settings', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  const { user } = renderInApp(<CopiesReminder songs={[old]} />);
  await user.click(screen.getByRole('button', { name: 'Not now' }));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  vi.restoreAllMocks();
});
