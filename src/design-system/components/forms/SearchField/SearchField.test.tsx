import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, test } from 'vitest';
import { SearchField } from './SearchField';

function Working() {
  const [value, setValue] = useState('');
  return <SearchField label="Find a song" value={value} onChange={setValue} />;
}

test('finds while typing, and Escape clears it', async () => {
  render(<Working />);
  const field = screen.getByRole('searchbox', { name: 'Find a song' });
  await userEvent.type(field, 'ode');
  expect(field).toHaveValue('ode');
  await userEvent.keyboard('{Escape}');
  expect(field).toHaveValue('');
});
