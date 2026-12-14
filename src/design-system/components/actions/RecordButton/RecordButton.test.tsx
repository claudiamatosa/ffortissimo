import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { RecordButton } from './RecordButton';

test('is named after what it does, with the beats that are left only to look at', async () => {
  const press = vi.fn();
  render(<RecordButton recording count={3} aria-label="Stop recording" onClick={press} />);
  const button = screen.getByRole('button', { name: 'Stop recording' });
  expect(button).toHaveTextContent('3');
  await userEvent.click(button);
  expect(press).toHaveBeenCalledOnce();
});
