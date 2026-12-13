import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { FollowNotes } from './FollowNotes';

test.each([true, false])('switches from %s to the opposite', async (on) => {
  const onChange = vi.fn();
  const { user } = renderInApp(<FollowNotes on={on} onChange={onChange} />);
  const toggle = screen.getByRole('switch', { name: 'Follow notes', checked: on });
  await user.click(toggle);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(!on);
});
