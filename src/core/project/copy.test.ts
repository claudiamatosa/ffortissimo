import { expect, test, vi } from 'vitest';
import { isCopied, outdated, withCopy } from './copy';

test('knows whether the latest version is in a file', () => {
  vi.spyOn(Date, 'now').mockReturnValue(1000);
  const song = { title: 'Winter', copy: undefined };
  expect(isCopied(song)).toBe(false);
  const copied = withCopy(song);
  expect(copied).toEqual({ title: 'Winter', copy: { at: 1000 } });
  expect(isCopied(copied)).toBe(true);
  const changed = outdated(copied);
  expect(changed.copy).toEqual({ at: 1000, changed: true });
  expect(isCopied(changed)).toBe(false);
  expect(isCopied(withCopy(changed))).toBe(true);
});

test('leaves a song as it is when there is nothing to note', () => {
  const song = { copy: undefined };
  expect(outdated(song)).toBe(song);
  const changed = { copy: { at: 1, changed: true } };
  expect(outdated(changed)).toBe(changed);
});
