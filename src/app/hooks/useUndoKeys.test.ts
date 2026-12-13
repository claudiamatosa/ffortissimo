import { fireEvent, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useUndoKeys } from './useUndoKeys';

test('undoes and redoes with the usual keys, and leaves other keys alone', () => {
  const [undo, redo] = [vi.fn(), vi.fn()];
  renderHook(() => useUndoKeys(undo, redo));
  fireEvent.keyDown(window, { key: 'z', metaKey: true });
  expect(undo).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(window, { key: 'Z', ctrlKey: true, shiftKey: true });
  fireEvent.keyDown(window, { key: 'y', ctrlKey: true });
  expect(redo).toHaveBeenCalledTimes(2);
  for (const event of [{ key: 'z' }, { key: 'a', metaKey: true }, { key: 'z', metaKey: true, altKey: true }])
    fireEvent.keyDown(window, event);
  expect(undo).toHaveBeenCalledTimes(1);
});
