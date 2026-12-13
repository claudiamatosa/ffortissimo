import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { usePanels } from './usePanels';

afterEach(() => vi.unstubAllGlobals());

/** A window this wide, in pixels. */
const setUp = (width: number) => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width >= Number(/\d+/.exec(query)),
    addEventListener() {},
    removeEventListener() {},
  }));
  const { result } = renderHook(usePanels);
  return {
    open: () => [result.current.add.open, result.current.selected.open],
    press: (panel: 'add' | 'selected', open: boolean) => act(() => result.current[panel].onOpen(open)),
  };
};

test('starts with both where there is room, and collapses each alone', () => {
  const { open, press } = setUp(1440);
  expect(open()).toEqual([true, true]);
  press('add', false);
  expect(open()).toEqual([false, true]);
});

test('starts with the tools on a tablet, and can show both', () => {
  const { open, press } = setUp(1194);
  expect(open()).toEqual([true, false]);
  press('selected', true);
  expect(open()).toEqual([true, true]);
});

test('shows one at a time where there is room for one', () => {
  const { open, press } = setUp(834);
  expect(open()).toEqual([true, false]);
  press('selected', true);
  expect(open()).toEqual([false, true]);
  press('add', true);
  expect(open()).toEqual([true, false]);
  press('add', false);
  expect(open()).toEqual([false, false]);
});
