import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { SpeedPanel } from './SpeedPanel';

const show = async (speed?: number) => {
  const open = sampleOpen({ settings: { difficulty: 'Beginner', accompaniment: 'none', position: 0, speed } });
  const view = renderInApp(<SpeedPanel />, { open });
  await view.user.click(screen.getByRole('button', { name: /^Speed, / }));
  return view;
};

test('says the speed, and opens on the tempo names within reach, the slowest first', async () => {
  await show();
  expect(screen.getByRole('button', { name: 'Speed, Allegro, 120' })).toBeInTheDocument();
  expect(screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent?.replace(/\s+/g, ' ').trim())).toEqual(
    ['Adagio70', 'Andante88', 'Moderato112', 'Original120', 'Allegro132', 'Presto180'],
  );
  expect(screen.getByRole('radio', { name: /Original/ })).toBeChecked();
});

test('changes to a tempo name, and back to exactly the speed of the song', async () => {
  const { user, store, unmount } = await show();
  await user.click(screen.getByRole('radio', { name: /Adagio/ }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ speed: 70 / 120 });
  unmount();
  const slow = await show(70 / 120);
  expect(screen.getByRole('button', { name: 'Speed, Adagio, 70' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /Adagio/ })).toBeChecked();
  await slow.user.click(screen.getByRole('radio', { name: /Original/ }));
  expect(slow.store.changeSettings).toHaveBeenLastCalledWith({ speed: 1 });
});

test('changes one beat a minute at a time, and stops at the slowest', async () => {
  const { user, store, unmount } = await show();
  await user.click(screen.getByRole('button', { name: 'Slower' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ speed: 119 / 120 });
  await user.click(screen.getByRole('button', { name: 'Faster' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ speed: 121 / 120 });
  unmount();
  await show(0.5);
  expect(screen.getByRole('button', { name: 'Slower' })).toBeDisabled();
  expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
});
