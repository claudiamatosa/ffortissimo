import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { OutputOverview } from './OutputOverview';

test('explains what a new song gives', () => {
  renderInApp(<OutputOverview onCompose={() => {}} />);
  expect(screen.getByRole('complementary', { name: 'What you’ll get' })).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    'Violin sheet music',
    'Something to play along with',
    'Three levels',
    'No recording or music?',
  ]);
});

test('offers to write a song instead', async () => {
  const onCompose = vi.fn();
  const { user } = renderInApp(<OutputOverview onCompose={onCompose} />);
  await user.click(screen.getByRole('button', { name: 'Compose a song' }));
  expect(onCompose).toHaveBeenCalledOnce();
});
