import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { Chip } from './Chip';

test('only removes, unless there is something to open', async () => {
  const onRemove = vi.fn();
  const onOpen = vi.fn();
  const { rerender } = render(<Chip label="Loud" remove="Remove Loud" onRemove={onRemove} />);
  expect(screen.getAllByRole('button')).toHaveLength(1);
  await userEvent.click(screen.getByRole('button', { name: 'Remove Loud' }));
  expect(onRemove).toHaveBeenCalledOnce();
  rerender(<Chip label="Slur" remove="Remove Slur" open="Change it" onRemove={onRemove} onOpen={onOpen} />);
  await userEvent.click(screen.getByRole('button', { name: 'Slur' }));
  expect(onOpen).toHaveBeenCalledOnce();
  expect(onRemove).toHaveBeenCalledOnce();
});
