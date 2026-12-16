import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { showColours, useColours } from './useColours';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

test('follows the device until someone chooses, and keeps the choice for the next visit', () => {
  const { result, unmount } = renderHook(() => useColours());
  expect(result.current[0]).toBe('auto');
  expect(document.documentElement.dataset.theme).toBeUndefined();
  act(() => result.current[1]('light'));
  expect(result.current[0]).toBe('light');
  expect(document.documentElement.dataset.theme).toBe('light');
  unmount();
  delete document.documentElement.dataset.theme;
  showColours();
  expect(document.documentElement.dataset.theme).toBe('light');
  const again = renderHook(() => useColours());
  act(() => again.result.current[1]('auto'));
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(localStorage.getItem('colours')).toBe('auto');
});

test('ignores a setting it does not know', () => {
  localStorage.setItem('colours', 'purple');
  showColours();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(renderHook(() => useColours()).result.current[0]).toBe('auto');
});
