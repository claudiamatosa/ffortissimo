import { expect, test, vi } from 'vitest';
import { readEach } from './useVoice';

test('reads the other recordings when one of them cannot be read', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const read = vi.fn(async (id: string) => {
    if (id === 'b') throw new Error('damaged');
    return id.toUpperCase();
  });
  const done = vi.fn();
  await readEach(['a', 'b', 'c'], read, done, new AbortController().signal);
  expect(done.mock.calls).toEqual([
    ['a', 'A'],
    ['c', 'C'],
  ]);
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
});

test('stops when nothing needs them any more', async () => {
  const controller = new AbortController();
  const done = vi.fn(() => controller.abort());
  await expect(readEach(['a', 'b'], async (id) => id, done, controller.signal)).rejects.toThrow();
  expect(done).toHaveBeenCalledOnce();
});
