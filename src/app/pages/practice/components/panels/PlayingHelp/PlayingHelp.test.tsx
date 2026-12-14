import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen } from '@/test/projects';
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
  for (const [name, setting] of [
    ['Strings', { strings: false }],
    ['Finger numbers', { fingers: false }],
  ] as const) {
    await user.click(screen.getByRole('switch', { name }));
    expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith(setting);
    vi.mocked(store.changeSettings).mockClear();
  }
  await user.click(screen.getByRole('switch', { name: 'Beat marker' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ beatMarker: false });
  await user.click(screen.getByRole('switch', { name: 'Follow the notes' }));
  expect(onFollow).toHaveBeenCalledExactlyOnceWith(false);
  vi.unstubAllGlobals();
});
