import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { JumpTool } from './JumpTool';

const tool = () => screen.getByRole('button', { name: 'D.S., back to the sign' });

test('opens what happens after the jump, and closes once it is chosen', async () => {
  const onChoose = vi.fn();
  const { user } = renderInApp(<JumpTool kind="ds" measure={11} signs={['ds-al-fine']} onChoose={onChoose} />);
  expect(tool()).toHaveAttribute('aria-pressed', 'true');
  await user.click(tool());
  expect(screen.getByRole('group', { name: 'Back to the sign' })).toHaveTextContent('For all of measure 12.');
  expect(screen.getByRole('button', { name: 'D.S. al Fine then play to Fine', pressed: true })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'D.S. al Coda then jump to the coda' }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith('ds-al-coda');
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  expect(tool()).toHaveFocus();
});

test('closes with Escape', async () => {
  const { user } = renderInApp(<JumpTool kind="ds" measure={0} signs={[]} onChoose={() => {}} />);
  await user.click(tool());
  await user.tab();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  expect(tool()).toHaveFocus();
});
