import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { ZoomChoice } from './ZoomChoice';

test('changes the size, and closes', async () => {
  const onChange = vi.fn();
  const { user } = renderInApp(<ZoomChoice zoom={1} onChange={onChange} />);
  await user.click(screen.getByRole('button', { name: 'Size, 100%' }));
  expect(screen.getAllByRole('radio')).toHaveLength(5);
  expect(screen.getByRole('radio', { name: '100%' })).toBeChecked();
  await user.click(screen.getByRole('radio', { name: '150%' }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(1.5);
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
});
