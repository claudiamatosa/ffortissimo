import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { Switch } from './Switch';

test.each([true, false])('switches from %s to the other', (on) => {
  const onChange = vi.fn();
  render(
    <>
      <p id="name">Metronome</p>
      <Switch on={on} labelledBy="name" onChange={onChange} />
    </>,
  );
  const control = screen.getByRole('switch', { name: 'Metronome' });
  expect(control).toHaveAttribute('aria-checked', String(on));
  fireEvent.click(control);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(!on);
});
