import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { MorePanel } from './MorePanel';

test('has what the bar of a phone has no room for', async () => {
  const { user, path } = renderInApp(<MorePanel follow onFollow={vi.fn()} />, {
    open: sampleOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('slider', { name: 'Violin volume' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Expert' })).toBeInTheDocument();
  expect(screen.getByRole('switch', { name: 'Beat marker' })).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Arrange' }));
  expect(path()).toBe('/songs/winter/edit');
});
