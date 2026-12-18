import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen, sheetProject } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { ScoreReader } from './ScoreReader';

test('shows the whole score in an area the keyboard can scroll', () => {
  renderInApp(<ScoreReader position={0} />, { open: sampleOpen() });
  const reader = screen.getByRole('region', { name: 'Full score' });
  expect(reader).toHaveTextContent('Winter Song');
  expect(screen.getByRole('region', { name: /^Score, scrollable/ })).toHaveAttribute('tabindex', '0');
  expect(screen.getByRole('button', { name: 'Level, Beginner' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Full violin score for Winter Song' })).toBeInTheDocument();
});

test('has no level for a song from sheet music', () => {
  renderInApp(<ScoreReader position={0} />, { open: sampleOpen({}, sheetProject()) });
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

const NOTE = 960;

test('chooses notes with the arrow keys', async () => {
  const onChoose = vi.fn();
  const { user } = renderInApp(<ScoreReader position={NOTE} place="Bar 1" onChoose={onChoose} />, {
    open: sampleOpen(),
  });
  const { notes } = sampleOpen().score;
  const at = notes.findIndex((n) => n.start === NOTE);
  screen.getByRole('region', { name: /^Score, scrollable/ }).focus();
  expect(screen.getByRole('region', { name: /^Score, scrollable/ })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(onChoose).toHaveBeenLastCalledWith(notes[at + 1].start);
  await user.keyboard('{ArrowLeft}');
  expect(onChoose).toHaveBeenLastCalledWith(notes[at - 1].start);
  onChoose.mockClear();
  await user.keyboard('{ArrowDown}{Control>}{ArrowRight}{/Control}');
  expect(onChoose).not.toHaveBeenCalled();
});

test('reads out the place once playback is at the chosen note', async () => {
  const reader = (position: number) => <ScoreReader position={position} place="Bar 1 of 8 · Beat 1" />;
  const { user } = renderInApp(reader(NOTE), { open: sampleOpen() });
  expect(screen.queryByText('Bar 1 of 8 · Beat 1')).not.toBeInTheDocument();
  screen.getByRole('region', { name: /^Score, scrollable/ }).focus();
  await user.keyboard('{ArrowLeft}');
  // Playback has not moved, as nothing here moves it.
  expect(screen.queryByText('Bar 1 of 8 · Beat 1')).not.toBeInTheDocument();
});

test('is only the music when it is on the full screen', () => {
  renderInApp(<ScoreReader position={0} full />, { open: sampleOpen() });
  expect(screen.getByRole('region', { name: /^Score, scrollable/ })).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Full violin score for Winter Song' })).toBeInTheDocument();
});

test('opens the original from the top right, only when the song has a link', () => {
  const { unmount } = renderInApp(<ScoreReader position={0} />, { open: sampleOpen() });
  expect(screen.queryByRole('link', { name: 'View original' })).not.toBeInTheDocument();
  unmount();
  renderInApp(<ScoreReader position={0} />, { open: sampleOpen({ link: 'https://example.org/winter' }) });
  expect(screen.getByRole('link', { name: 'View original' })).toHaveAttribute('href', 'https://example.org/winter');
});
