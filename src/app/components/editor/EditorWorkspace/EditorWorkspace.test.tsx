import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fakeAudio } from '@/test/fakeAudio';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { EditorWorkspace } from './EditorWorkspace';

// Drawing needs a real browser.
vi.mock('@/app/components/score/ScoreView/useDrawnScore', () => {
  const staff = { items: [], measures: [] };
  const nothing = { host: { current: null }, drawn: staff, beside: staff, both: staff.measures, headings: [] };
  return { useDrawnScore: () => nothing };
});
beforeEach(() => void fakeAudio());
afterEach(() => vi.unstubAllGlobals());

test('brings the tools, score, panels and playback together', () => {
  renderInApp(<EditorWorkspace label="Arrange" title="Arrange Winter Song" />, { open: sampleOpen() });
  for (const name of ['Arrange', 'Playback']) expect(screen.getByRole('region', { name })).toBeInTheDocument();
  for (const name of ['Add', 'Selected note']) expect(screen.getByRole('complementary', { name })).toBeInTheDocument();
  expect(screen.getByRole('application')).toBeInTheDocument();
});

test('undoes and redoes with the usual keys, and leaves other keys alone', () => {
  const { store } = renderInApp(<EditorWorkspace label="Arrange" title="Arrange Winter Song" />, {
    open: { ...sampleOpen(), canUndo: true, canRedo: true },
  });
  fireEvent.keyDown(window, { key: 'z', metaKey: true });
  expect(store.undo).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(window, { key: 'Z', ctrlKey: true, shiftKey: true });
  fireEvent.keyDown(window, { key: 'y', ctrlKey: true });
  expect(store.redo).toHaveBeenCalledTimes(2);
  for (const event of [{ key: 'z' }, { key: 'a', metaKey: true }, { key: 'z', metaKey: true, altKey: true }])
    fireEvent.keyDown(window, event);
  expect(store.undo).toHaveBeenCalledTimes(1);
});
