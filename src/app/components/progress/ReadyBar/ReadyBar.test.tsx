import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { ReadyBar } from './ReadyBar';

test('waits for the person to practise, or to leave', async () => {
  const { user, store } = renderInApp(<ReadyBar details="northbound.mp3 · 3:18" />);
  expect(screen.getByRole('region', { name: 'Ready when you are' })).toHaveTextContent('northbound.mp3 · 3:18');
  await user.click(screen.getByRole('button', { name: 'Let’s practise!' }));
  expect(store.practise).toHaveBeenCalledOnce();
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(store.leaveNaming).toHaveBeenCalledOnce();
});
