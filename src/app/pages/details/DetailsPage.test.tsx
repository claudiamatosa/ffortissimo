import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { DetailsPage } from './DetailsPage';

const naming = { fileName: 'ode-to-joy.musicxml', details: { title: 'Ode to Joy', composer: 'L. van Beethoven' } };

test('shows the details read from the sheet music, to change before practice', async () => {
  const { user, store } = renderInApp(<DetailsPage />, { path: '/details', naming });
  expect(screen.getByRole('heading', { level: 1, name: 'Ode to Joy' })).toBeInTheDocument();
  expect(screen.getByLabelText('By')).toHaveValue('L. van Beethoven');
  expect(screen.getByText('ode-to-joy.musicxml')).toBeInTheDocument();
  await user.type(screen.getByLabelText('Link to the original'), 'x');
  expect(store.describeSong).toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Let’s practise!' }));
  expect(store.practise).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(store.leaveNaming).toHaveBeenCalledOnce();
});

test('goes to Add a piece when there is nothing waiting', () => {
  const { path } = renderInApp(<DetailsPage />, { path: '/details' });
  expect(path()).toBe('/add');
});
