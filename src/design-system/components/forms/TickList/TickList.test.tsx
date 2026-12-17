import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { TickList } from './TickList';

const items = [
  { id: 'a', label: 'Northbound', detail: '14 MB' },
  { id: 'b', label: 'Minuet in G', extra: <p>What to do with it</p> },
  { id: 'c', label: 'Ode to Joy', unavailable: true },
];
const show = (ticked: string[], onChange = vi.fn()) => {
  render(<TickList label="Pieces" all="All 2 pieces" items={items} ticked={ticked} onChange={onChange} names />);
  return onChange;
};
const box = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name: new RegExp(name) });

test('ticks and unticks one item', async () => {
  const onChange = show(['a']);
  await userEvent.click(box('Minuet in G'));
  expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
  await userEvent.click(box('Northbound'));
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test('ticks every item that can be, or none, from the line at the top', async () => {
  const onChange = show(['a']);
  expect(box('All 2 pieces').indeterminate).toBe(true);
  await userEvent.click(box('All 2 pieces'));
  expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
});

test('shows the line at the top as ticked when every item that can be is', async () => {
  const onChange = show(['a', 'b']);
  expect(box('All 2 pieces')).toBeChecked();
  expect(box('All 2 pieces').indeterminate).toBe(false);
  await userEvent.click(box('All 2 pieces'));
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test('keeps an item that isn’t available unticked, and shows what belongs to a ticked one', () => {
  show(['b', 'c']);
  expect(box('Ode to Joy')).toBeDisabled();
  expect(box('Ode to Joy')).not.toBeChecked();
  expect(screen.getByText('What to do with it')).toBeVisible();
  expect(screen.getByRole('list', { name: 'Pieces' })).toBeVisible();
});

test('hides what belongs to an item until it is ticked', () => {
  show(['a']);
  expect(screen.queryByText('What to do with it')).toBeNull();
});
