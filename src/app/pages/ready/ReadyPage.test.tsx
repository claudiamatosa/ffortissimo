import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fakeAudio } from '@/test/fakeAudio';
import { countingOpen, sampleOpen, sheetProject } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { ReadyPage } from './ReadyPage';

let audio: ReturnType<typeof fakeAudio>;
beforeEach(() => {
  audio = fakeAudio();
});
afterEach(() => vi.unstubAllGlobals());
const panel = () => within(screen.getByRole('complementary', { name: 'Your song is ready' }));

test('says what the song is like, and leads on', async () => {
  const { user, path } = renderInApp(<ReadyPage />, { open: sampleOpen(), path: '/songs/winter/ready' });
  expect(
    panel()
      .getAllByRole('definition')
      .map((fact) => fact.textContent),
  ).toEqual(['Winter Song.mp3', '8 measures, 0:16', 'G major, 4/4', 'Allegro, 120']);
  await user.click(panel().getByRole('link', { name: 'Arrange' }));
  expect(path()).toBe('/songs/winter/edit');
  await user.click(panel().getByRole('link', { name: 'Practice' }));
  expect(path()).toBe('/songs/winter/practice');
});

test('leads on before anything else in the panel', () => {
  renderInApp(<ReadyPage />, { open: sampleOpen(), path: '/songs/winter/ready' });
  const [link, facts] = [panel().getByRole('link', { name: 'Practice' }), panel().getAllByRole('term')[0]];
  expect(link.compareDocumentPosition(facts)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test('plays the excerpt with the backing, only the backing, or as it was', async () => {
  const { user } = renderInApp(<ReadyPage />, { open: sampleOpen(), path: '/songs/winter/ready' });
  await user.click(screen.getByRole('button', { name: 'Play' }));
  await waitFor(() => expect(audio.gains.map((g) => g.level)).toEqual([1, 0.7]));
  await user.click(screen.getByRole('radio', { name: 'Original mix' }));
  await waitFor(() => expect(audio.gains.map((g) => g.level)).toEqual([0, 0, 1]));
});

test('copies no recording before it is heard', () => {
  const { read, open } = countingOpen();
  renderInApp(<ReadyPage />, { open, path: '/songs/winter/ready' });
  expect(read).toEqual([]);
});

test('asks to check sheet music against the page, and says when there is no piano', () => {
  const { unmount } = renderInApp(<ReadyPage />, { open: sampleOpen({}, sheetProject()), path: '/ready' });
  expect(panel().getByText(/Check the violin part against the page/)).toBeInTheDocument();
  expect(panel().queryByRole('radio', { name: 'Original mix' })).not.toBeInTheDocument();
  unmount();
  renderInApp(<ReadyPage />, { open: sampleOpen({}, sheetProject({ piano: false })), path: '/ready' });
  expect(panel().getByText(/no piano part/)).toBeInTheDocument();
  expect(panel().queryByRole('radio')).not.toBeInTheDocument();
});

test('leaves undo and the modes to the pages that need them', () => {
  renderInApp(<ReadyPage />, { open: sampleOpen(), path: '/songs/winter/ready' });
  expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  expect(screen.queryByRole('navigation', { name: 'Modes' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
});
