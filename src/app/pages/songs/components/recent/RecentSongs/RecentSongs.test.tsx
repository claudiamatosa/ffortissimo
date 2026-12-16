import { fireEvent, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { savedSong, savedSongs } from '@/test/songs';
import { inARow, RecentSongs } from './RecentSongs';

const songs = savedSongs();
const recent = () => screen.getByRole('region', { name: 'Recent songs' });
const titles = () =>
  within(recent())
    .getAllByRole('link')
    .map((link) => link.querySelector('strong')!.textContent);
const middle = () => within(recent()).getByRole('link', { current: true }).querySelector('strong')!.textContent;
const swipe = (from: number, to: number) => {
  fireEvent.pointerDown(recent(), { clientX: from });
  fireEvent.pointerUp(recent(), { clientX: to });
};

test('lays the songs in a row, the latest in the middle and the next ones to its right and left in turn', () => {
  const ids = (count: number) => inARow(songs.slice(0, count)).map(({ id }) => id);
  const [first, second, third, fourth] = songs.map(({ id }) => id);
  expect(ids(0)).toEqual([]);
  expect(ids(1)).toEqual([first]);
  expect(ids(4)).toEqual([third, first, second, fourth]);
});

test('starts with the latest song in the middle', () => {
  renderInApp(<RecentSongs songs={songs} />);
  expect(titles()).toHaveLength(4);
  expect(middle()).toBe(songs[0].title);
});

test('brings the next song to the middle with the arrows, until there are no more', async () => {
  const { user } = renderInApp(<RecentSongs songs={songs} />);
  const left = screen.getByRole('button', { name: 'Song to the left' });
  const right = screen.getByRole('button', { name: 'Song to the right' });
  await user.click(right);
  expect(middle()).toBe(songs[1].title);
  await user.click(right);
  expect(middle()).toBe(songs[3].title);
  expect(right).toBeDisabled();
  // Only the sheets within two places of the middle are laid out.
  expect(titles()).toEqual([songs[0].title, songs[1].title, songs[3].title]);
  await user.click(left);
  await user.click(left);
  await user.click(left);
  expect(middle()).toBe(songs[2].title);
  expect(left).toBeDisabled();
});

test('follows a swipe, and doesn’t open the sheet it ends on', () => {
  const { path } = renderInApp(<RecentSongs songs={songs} />);
  swipe(300, 200);
  expect(middle()).toBe(songs[1].title);
  const link = within(recent()).getByRole('link', { current: true });
  expect(fireEvent.click(link)).toBe(false);
  expect(path()).toBe('/');
  swipe(200, 300);
  expect(middle()).toBe(songs[0].title);
  // Too short to be a swipe.
  swipe(200, 220);
  expect(middle()).toBe(songs[0].title);
});

test('opens a song that is pressed', async () => {
  const { user, path } = renderInApp(<RecentSongs songs={songs} />);
  await user.click(within(recent()).getByRole('link', { current: true }));
  expect(path()).toBe(`/songs/${songs[0].id}/practice`);
});

test('has no arrows for one song', () => {
  renderInApp(<RecentSongs songs={[savedSong()]} />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
