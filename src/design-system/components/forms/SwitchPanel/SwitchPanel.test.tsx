import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { SwitchPanel } from './SwitchPanel';

test.each([true, false])('is a switch named by its title (on: %s)', async (on) => {
  const onChange = vi.fn();
  render(<SwitchPanel title="Follow notes" hint="Scrolls" on={on} onChange={onChange} />);
  const toggle = screen.getByRole('switch', { name: 'Follow notes', checked: on });
  await userEvent.click(toggle);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(!on);
});
