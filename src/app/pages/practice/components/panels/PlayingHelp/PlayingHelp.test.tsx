import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { duetOpen, sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { PlayingHelp } from './PlayingHelp';

test('says which note is played, and what to show', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const onFollow = vi.fn();
  const { user, store } = renderInApp(<PlayingHelp position={960} follow onFollow={onFollow} />, {
    open: sampleOpen(),
  });
  expect(screen.getByRole('complementary', { name: 'Playing help' })).toHaveTextContent(
    'A, open stringon the A string',
  );
  expect(screen.getByTestId('fingerboard')).toHaveTextContent('EA0DG');
  // Strings and note names aren't on the music, so there is nothing to show of them.
  expect(screen.queryByRole('switch', { name: 'Strings' })).not.toBeInTheDocument();
  expect(screen.queryByRole('switch', { name: 'Note names' })).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'On every note' })).toBeChecked();
  await user.click(screen.getByRole('radio', { name: 'Only where the string isn’t the usual one' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ fingers: 'unusual' });
  vi.mocked(store.changeSettings).mockClear();
  await user.click(screen.getByRole('switch', { name: 'Finger numbers' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ fingers: false });
  vi.mocked(store.changeSettings).mockClear();
  await user.click(screen.getByRole('switch', { name: 'Beat marker' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ beatMarker: false });
  await user.click(screen.getByRole('switch', { name: 'Follow the notes' }));
  expect(onFollow).toHaveBeenCalledExactlyOnceWith(false);
  vi.unstubAllGlobals();
});

test('chooses which of two violins are on the page', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  const help = <PlayingHelp position={0} follow onFollow={vi.fn()} />;
  const { user, store, unmount } = renderInApp(help, { open: duetOpen() });
  await user.click(screen.getByRole('button', { name: 'Open Playing help' }));
  expect(screen.getByRole('radio', { name: 'Both' })).toBeChecked();
  await user.click(screen.getByRole('radio', { name: 'Violin 2' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ violin: 2, onlyOpen: true });
  unmount();

  const one = renderInApp(help, { open: duetOpen({ onlyOpen: true }) });
  await one.user.click(screen.getByRole('button', { name: 'Open Playing help' }));
  expect(screen.getByRole('radio', { name: 'Violin 1' })).toBeChecked();
  await one.user.click(screen.getByRole('radio', { name: 'Both' }));
  expect(one.store.changeSettings).toHaveBeenLastCalledWith({ onlyOpen: false });
  vi.unstubAllGlobals();
});

test('collapses the fingerboard, and keeps the note in words', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const help = <PlayingHelp position={0} follow onFollow={vi.fn()} />;
  const { user, store, unmount } = renderInApp(help, { open: sampleOpen() });
  await user.click(screen.getByRole('button', { name: 'Fingerboard', expanded: true }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ fingerboard: false });
  unmount();

  const { settings } = sampleOpen().project;
  const collapsed = renderInApp(help, { open: sampleOpen({ settings: { ...settings, fingerboard: false } }) });
  expect(screen.queryByTestId('fingerboard')).toBeNull();
  expect(screen.getByText('G, third finger')).toBeInTheDocument();
  await collapsed.user.click(screen.getByRole('button', { name: 'Fingerboard', expanded: false }));
  expect(collapsed.store.changeSettings).toHaveBeenCalledExactlyOnceWith({ fingerboard: true });
  vi.unstubAllGlobals();
});
