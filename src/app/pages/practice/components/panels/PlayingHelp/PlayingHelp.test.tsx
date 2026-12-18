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
  expect(screen.getByTestId('fingerboard')).toHaveTextContent('EADG');
  expect(screen.getByTestId('fingerboard').querySelector('[data-played]')).toHaveTextContent('A');
  // Strings and note names aren't on the music, so there is nothing to show of them.
  expect(screen.queryByRole('switch', { name: 'Strings' })).not.toBeInTheDocument();
  expect(screen.queryByRole('switch', { name: 'Note names' })).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Only where the string isn’t the usual one' })).toBeChecked();
  await user.click(screen.getByRole('radio', { name: 'On every note' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ fingers: true });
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

test('names the played note in the key of its movement', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const open = sampleOpen();
  const sharp = { tonic: 2, minor: false, fifths: 2, scale: [2, 4, 6, 7, 9, 11, 1] };
  const flat = { tonic: 5, minor: false, fifths: -1, scale: [5, 7, 9, 10, 0, 2, 4] };
  const notes = open.score.notes.map((note) => (note.start === 960 ? { ...note, midi: 70, alter: undefined } : note));
  const help = <PlayingHelp position={960} follow onFollow={vi.fn()} />;
  const named = (movements?: { measure: number; key?: typeof flat }[]) => {
    const { unmount } = renderInApp(help, {
      open: { ...open, score: { ...open.score, key: sharp, notes, movements } },
    });
    const text = screen.getByRole('complementary', { name: 'Playing help' }).textContent;
    unmount();
    return text;
  };
  expect(named()).toContain('A♯');
  expect(named([{ measure: 0, key: flat }])).toContain('B♭');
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

test('starts open where there is room, whatever the pointer, and as a tab where there isn’t', () => {
  const asked: string[] = [];
  const room = (matches: boolean) => (query: string) => {
    asked.push(query);
    return { matches, addEventListener() {}, removeEventListener() {} };
  };
  const help = <PlayingHelp position={0} follow onFollow={vi.fn()} />;
  vi.stubGlobal('matchMedia', room(true));
  const wide = renderInApp(help, { open: sampleOpen() });
  expect(screen.getByRole('button', { name: 'Collapse Playing help' })).toHaveAttribute('aria-expanded', 'true');
  expect(asked).toContain('(min-width: 1001px)');
  wide.unmount();

  vi.stubGlobal('matchMedia', room(false));
  renderInApp(help, { open: sampleOpen() });
  expect(screen.getByRole('button', { name: 'Open Playing help' })).toHaveAttribute('aria-expanded', 'false');
  vi.unstubAllGlobals();
});
