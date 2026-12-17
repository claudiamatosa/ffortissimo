import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { writtenOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { MeterMenu } from './MeterMenu';

test('changes the time signature, with as many measures as the notes need', async () => {
  const { user, store } = renderInApp(<MeterMenu />, { open: writtenOpen() });
  await user.click(screen.getByRole('button', { name: 'Time signature, 4/4' }));
  expect(screen.getAllByRole('radio')).toHaveLength(8);
  await user.click(screen.getByRole('radio', { name: '3/4' }));
  expect(vi.mocked(store.changeScore).mock.lastCall![0]).toMatchObject({
    meters: [{ measure: 0, beats: 3, beatType: 4 }],
    measures: 6,
  });
});

test('leaves out what would cut a triplet in two, and says so', async () => {
  const tuplets = [{ start: 2400, end: 3360, actual: 3, normal: 2 }];
  const { user } = renderInApp(<MeterMenu />, { open: writtenOpen({ tuplets }) });
  await user.click(screen.getByRole('button', { name: 'Time signature, 4/4' }));
  expect(screen.queryByRole('radio', { name: '3/4' })).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: '4/4' })).toBeChecked();
  expect(screen.getByText('Not while a triplet would be cut in two by a bar line.')).toBeInTheDocument();
});

test('waits until there is one ending', async () => {
  const endings = { measure: 2, chosen: 2, list: [{ id: 1 }, { id: 2 }] };
  const { user } = renderInApp(<MeterMenu />, { open: { ...writtenOpen(), endings } });
  await user.click(screen.getByRole('button', { name: 'Time signature, 4/4' }));
  expect(screen.getAllByRole('radio')).toHaveLength(1);
  expect(screen.getByText(/^The other endings would no longer fit/)).toBeInTheDocument();
});
