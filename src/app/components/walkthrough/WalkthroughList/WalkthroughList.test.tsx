import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { WalkthroughList } from './WalkthroughList';

test('lists who each walkthrough is for and where it starts, and chooses one', async () => {
  const onChoose = vi.fn();
  const { user } = renderInApp(<WalkthroughList onChoose={onChoose} />);
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
    'For studentsStarts with Practice',
    'For teachersStarts with adding music and arranging it',
    'For composersStarts with Compose',
  ]);
  await user.click(screen.getByRole('button', { name: /For teachers/ }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith('teacher');
});
