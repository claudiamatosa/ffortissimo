import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import type { Repeat } from '@/app/hooks/useScorePlayback';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { RepeatPanel } from './RepeatPanel';

const setUp = async (over: Partial<Repeat> = {}) => {
  const repeat: Repeat = {
    kind: 'off',
    section: { first: 2, last: 5 },
    choose: vi.fn(),
    changeSection: vi.fn(),
    ...over,
  };
  const view = renderInApp(<RepeatPanel repeat={repeat} />, { open: sampleOpen() });
  await view.user.click(screen.getByRole('button', { name: /^Repeat, / }));
  return { repeat, ...view };
};
const button = (name: string) => screen.getByRole('button', { name });

test('repeats nothing, everything or a section', async () => {
  const { user, repeat } = await setUp();
  expect(screen.getByRole('radio', { name: 'Off' })).toBeChecked();
  expect(screen.getAllByRole('button')).toHaveLength(1);
  await user.click(screen.getByRole('radio', { name: 'Whole piece' }));
  expect(repeat.choose).toHaveBeenLastCalledWith('whole');
  await user.click(screen.getByRole('radio', { name: 'Section' }));
  expect(repeat.choose).toHaveBeenLastCalledWith('section');
});

test('chooses the first and last measure', async () => {
  const { user, repeat } = await setUp({ kind: 'section' });
  expect(button('Repeat, 3 to 6')).toBeInTheDocument();
  expect(screen.getByText('3')).toBeInTheDocument();
  expect(screen.getByText('6')).toBeInTheDocument();
  await user.click(button('Start one measure earlier'));
  expect(repeat.changeSection).toHaveBeenLastCalledWith({ first: 1, last: 5 });
  await user.click(button('End one measure later'));
  expect(repeat.changeSection).toHaveBeenLastCalledWith({ first: 2, last: 6 });
});

test('keeps at least one measure, inside the score', async () => {
  const { unmount } = await setUp({ kind: 'section', section: { first: 0, last: 0 } });
  for (const name of ['Start one measure earlier', 'Start one measure later', 'End one measure earlier'])
    expect(button(name)).toBeDisabled();
  unmount();
  await setUp({ kind: 'section', section: { first: 7, last: 7 } });
  expect(button('End one measure later')).toBeDisabled();
});
