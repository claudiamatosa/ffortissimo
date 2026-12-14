import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { usePencil } from '@/app/hooks/usePencil';
import { sampleOpen, sampleProject } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { PencilTools } from './PencilTools';

function Tools() {
  return <PencilTools pencil={usePencil()} />;
}
const setUp = async (open = sampleOpen()) => {
  const view = renderInApp(<Tools />, { open });
  const press = (name: string) => view.user.click(screen.getByRole('button', { name }));
  await press('Pencil');
  return { ...view, press };
};
const pressed = () =>
  screen.getAllByRole('button', { pressed: true }).map((b) => b.getAttribute('aria-label') ?? b.textContent);

test('starts with the red pencil, and goes back to its button when done', async () => {
  const { press, store } = await setUp();
  expect(pressed()).toEqual(['Red pencil']);
  expect(store.changeSettings).not.toHaveBeenCalled();
  await press('Done');
  expect(screen.getByRole('button', { name: 'Pencil' })).toHaveFocus();
});

test('writes words in either colour, and rubs out in none', async () => {
  const { press } = await setUp();
  await press('Words');
  await press('Blue pencil');
  expect(pressed()).toEqual(['Blue pencil', 'Words']);
  await press('Rub out');
  expect(pressed()).toEqual(['Rub out']);
  await press('Blue pencil');
  expect(pressed()).toEqual(['Blue pencil']);
  await press('Rub out');
  await press('Rub out');
  expect(pressed()).toEqual(['Blue pencil']);
});

test('shows pencil marks again, if they were hidden', async () => {
  const { settings } = sampleProject();
  const { store } = await setUp(sampleOpen({ settings: { ...settings, pencil: false } }));
  expect(store.changeSettings).toHaveBeenCalledExactlyOnceWith({ pencil: true });
});
