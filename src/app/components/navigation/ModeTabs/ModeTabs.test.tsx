import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { ModeTabs } from './ModeTabs';

test('moves between the modes of one song, imported ones too', async () => {
  const { user, path } = renderInApp(<ModeTabs songId="winter" />, { path: '/songs/winter/practice' });
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Practice', 'Arrange', 'Compose']);
  expect(screen.getByRole('link', { name: 'Practice' })).toHaveAttribute('aria-current', 'page');
  await user.click(screen.getByRole('link', { name: 'Arrange' }));
  expect(path()).toBe('/songs/winter/edit');
  expect(screen.getByRole('link', { name: 'Arrange' })).toHaveAttribute('aria-current', 'page');
});
