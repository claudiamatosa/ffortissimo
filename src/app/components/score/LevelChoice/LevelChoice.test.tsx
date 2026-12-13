import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen, sheetProject } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { LevelChoice } from './LevelChoice';

test('changes the level, and closes', async () => {
  const { user, store } = renderInApp(<LevelChoice />, { open: sampleOpen() });
  await user.click(screen.getByRole('button', { name: 'Level, Beginner' }));
  await user.click(screen.getByRole('radio', { name: 'Expert' }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ difficulty: 'Expert' });
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();
});

test('has nothing to choose for sheet music', () => {
  renderInApp(<LevelChoice />, { open: sampleOpen({}, sheetProject()) });
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
