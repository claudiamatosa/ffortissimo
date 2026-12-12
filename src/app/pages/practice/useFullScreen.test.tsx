import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, test, vi } from 'vitest';
import { useFullScreen } from './useFullScreen';

/** jsdom has no full screen of its own. `allowed` is false where the browser refuses. */
function setUp({ allowed = true, start = ['/practice'], slow = false } = {}) {
  const waiting: (() => void)[] = [];
  /** A slow browser answers only when the test says so. */
  const answer = () => (slow ? new Promise<void>((resolve) => waiting.push(resolve)) : Promise.resolve());
  let element: Element | null = null;
  const change = (to: Element | null) => {
    element = to;
    document.dispatchEvent(new Event('fullscreenchange'));
  };
  const request = vi.fn(async () => {
    if (!allowed) throw new TypeError('Not allowed');
    await answer();
    change(document.documentElement);
  });
  const exit = vi.fn(async () => {
    await answer();
    change(null);
  });
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element });
  Object.assign(document.documentElement, { requestFullscreen: request });
  Object.assign(document, { exitFullscreen: exit });
  let shown: ReturnType<typeof useFullScreen>;
  function Page(): ReactNode {
    shown = useFullScreen();
    return null;
  }
  const router = createMemoryRouter([{ path: '*', element: <Page /> }], {
    initialEntries: start,
    initialIndex: start.length - 1,
  });
  const view = renderHook(() => null, { wrapper: () => <RouterProvider router={router} /> });
  /** Lets the browser finish the first thing it was asked. */
  const finish = () => act(async () => waiting.shift()!());
  return {
    ...view,
    router,
    request,
    exit,
    finish,
    isWhole: () => element !== null,
    now: () => shown,
    leaveByBrowser: () => act(async () => change(null)),
  };
}
afterEach(() => {
  Reflect.deleteProperty(document, 'fullscreenElement');
  Reflect.deleteProperty(document, 'exitFullscreen');
  Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
});

test('opens on the whole screen, and closes where it started', async () => {
  const { now, router, request, exit } = setUp({ start: ['/', '/practice'] });
  expect(now().isFull).toBe(false);
  await act(async () => now().open());
  expect(now().isFull).toBe(true);
  expect(request).toHaveBeenCalledOnce();
  expect(router.state.location).toMatchObject({ pathname: '/practice', search: '?view=full' });
  await act(async () => now().close());
  expect(now().isFull).toBe(false);
  expect(exit).toHaveBeenCalledOnce();
  expect(router.state.location).toMatchObject({ pathname: '/practice', search: '' });
  // No extra step is left behind for Back.
  await act(async () => router.navigate(-1));
  expect(router.state.location.pathname).toBe('/');
});

test('closes with Back', async () => {
  const { now, router, exit } = setUp();
  await act(async () => now().open());
  await act(async () => router.navigate(-1));
  expect(now().isFull).toBe(false);
  expect(exit).toHaveBeenCalledOnce();
});

test('closes when the browser leaves full screen by itself', async () => {
  const { now, leaveByBrowser } = setUp();
  await act(async () => now().open());
  await leaveByBrowser();
  expect(now().isFull).toBe(false);
});

test('fills the page where the browser refuses, and closes with Escape', async () => {
  const { now, exit } = setUp({ allowed: false });
  await act(async () => now().open());
  expect(now().isFull).toBe(true);
  await act(async () => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(now().isFull).toBe(false);
  expect(exit).not.toHaveBeenCalled();
});

test('works in browsers with no full screen, as on iPhones', async () => {
  const { now } = setUp();
  Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
  await act(async () => now().open());
  expect(now().isFull).toBe(true);
  await act(async () => now().close());
  expect(now().isFull).toBe(false);
});

test('stays open after a reload, and closes without leaving the page', async () => {
  const { now, router } = setUp({ start: ['/', '/practice?view=full'] });
  expect(now().isFull).toBe(true);
  await act(async () => now().close());
  expect(router.state.location).toMatchObject({ pathname: '/practice', search: '' });
});

test('leaves the whole screen when the page is left', async () => {
  const { now, router, exit, unmount } = setUp();
  await act(async () => now().open());
  expect(router.state.location.search).toBe('?view=full');
  unmount();
  expect(exit).toHaveBeenCalledOnce();
});

test('leaves no page when it is closed twice', async () => {
  const { now, router } = setUp({ start: ['/', '/practice'] });
  await act(async () => now().open());
  const { close } = now();
  await act(async () => {
    close();
    close();
  });
  expect(router.state.location).toMatchObject({ pathname: '/practice', search: '' });
});

test('opens once when it is asked twice, and can still be closed', async () => {
  const { now, router } = setUp({ start: ['/', '/practice'] });
  const { open } = now();
  await act(async () => {
    open();
    open();
  });
  await act(async () => now().close());
  expect(now().isFull).toBe(false);
  expect(router.state.location.pathname).toBe('/practice');
});

test('leaves the whole screen again when the browser gives it after closing', async () => {
  const { now, exit, finish, isWhole } = setUp({ slow: true });
  await act(async () => now().open());
  await act(async () => now().close());
  expect(exit).not.toHaveBeenCalled();
  await finish();
  expect(exit).toHaveBeenCalledOnce();
  await finish();
  expect(isWhole()).toBe(false);
});

test('stays open when the browser is still leaving from the last time', async () => {
  const { now, finish } = setUp({ slow: true });
  await act(async () => now().open());
  await finish();
  await act(async () => now().close());
  await act(async () => now().open());
  await finish();
  expect(now().isFull).toBe(true);
});
