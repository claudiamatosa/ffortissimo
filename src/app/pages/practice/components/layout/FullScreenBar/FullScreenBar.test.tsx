import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { FullScreenBar } from './FullScreenBar';

test('shows the name of the piece, which gets focus, and closes', async () => {
  const onClose = vi.fn();
  const { user } = renderInApp(<FullScreenBar title="Winter Song" onClose={onClose} />);
  const name = screen.getByRole('heading', { level: 1, name: 'Winter Song' });
  expect(name).toHaveFocus();
  expect(name).toHaveAttribute('translate', 'no');
  await user.click(screen.getByRole('button', { name: 'Close full screen' }));
  expect(onClose).toHaveBeenCalledOnce();
});
