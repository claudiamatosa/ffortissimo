import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { MessageBar } from './MessageBar';

test('says what is going on, with progress only when there is some', () => {
  const { rerender } = render(<MessageBar title="Add a song">Any song.</MessageBar>);
  expect(screen.getByText('Add a song')).toBeInTheDocument();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  rerender(
    <MessageBar
      title="40%"
      progress={{ label: 'Progress', percent: 40 }}
      action={<button type="button">Cancel</button>}
    >
      Wait.
    </MessageBar>,
  );
  expect(screen.getByRole('progressbar', { name: 'Progress' })).toHaveAttribute('aria-valuenow', '40');
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
});
