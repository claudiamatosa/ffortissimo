import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { OutputOverview } from './OutputOverview';

test('explains what a new song gives', () => {
  renderInApp(<OutputOverview />);
  expect(screen.getByRole('complementary', { name: 'What you’ll get' })).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    'Violin sheet music',
    'Something to play along with',
    'Three levels',
  ]);
});
