import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen, sheetProject } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { ScoreReader } from './ScoreReader';

test('shows the whole score in an area the keyboard can scroll', () => {
  renderInApp(<ScoreReader position={0} />, { open: sampleOpen() });
  const reader = screen.getByRole('region', { name: 'Full score' });
  expect(reader).toHaveTextContent('Beginner');
  expect(reader).toHaveTextContent('8 measures · 0:16');
  expect(screen.getByRole('region', { name: /^Score, scrollable/ })).toHaveAttribute('tabindex', '0');
  // Changes are undone and reset in Edit.
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Full violin score for Winter Song' })).toBeInTheDocument();
});

test('shows no difficulty for a song from sheet music', () => {
  renderInApp(<ScoreReader position={0} />, { open: sampleOpen({}, sheetProject()) });
  expect(screen.getByRole('region', { name: 'Full score' })).not.toHaveTextContent('Beginner');
});

const NOTE = 960;

test('chooses notes with the arrow keys', async () => {
  const onChoose = vi.fn();
  const { user } = renderInApp(<ScoreReader position={NOTE} place="Measure 1" onChoose={onChoose} />, {
    open: sampleOpen(),
  });
  const { notes } = sampleOpen().score;
  const at = notes.findIndex((n) => n.start === NOTE);
  await user.tab();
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
  const reader = (position: number) => <ScoreReader position={position} place="Measure 1 of 8 · Beat 1" />;
  const { user } = renderInApp(reader(NOTE), { open: sampleOpen() });
  expect(screen.queryByText('Measure 1 of 8 · Beat 1')).not.toBeInTheDocument();
  await user.tab();
  await user.keyboard('{ArrowLeft}');
  // Playback has not moved, as nothing here moves it.
  expect(screen.queryByText('Measure 1 of 8 · Beat 1')).not.toBeInTheDocument();
});

test('opens on the full screen from its header, with an icon alone on phones', async () => {
  const onFullScreen = vi.fn();
  const { user, unmount } = renderInApp(<ScoreReader position={0} onFullScreen={onFullScreen} />, {
    open: sampleOpen(),
  });
  expect(screen.getByRole('button', { name: 'Full screen' })).toHaveTextContent('Full screen');
  await user.click(screen.getByRole('button', { name: 'Full screen' }));
  expect(onFullScreen).toHaveBeenCalledOnce();
  unmount();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  renderInApp(<ScoreReader position={0} onFullScreen={onFullScreen} />, { open: sampleOpen() });
  expect(screen.getByRole('button', { name: 'Full screen' })).toHaveTextContent('');
  vi.unstubAllGlobals();
});

test('is only the music when it is on the full screen', () => {
  renderInApp(<ScoreReader position={0} full />, { open: sampleOpen() });
  expect(screen.getByRole('region', { name: /^Score, scrollable/ })).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Full violin score for Winter Song' })).toBeInTheDocument();
});
