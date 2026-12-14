import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { ChangeList } from './ChangeList';

test('goes to the place of the change that is pressed', async () => {
  const onShow = vi.fn();
  const listChanges = () => ({ changes: [{ kind: 'other' as const, at: 3840 }], earlier: 0 });
  const { user } = renderInApp(<ChangeList onShow={onShow} />, { open: { ...sampleOpen(), listChanges } });
  await user.click(screen.getByRole('button', { name: 'Show: Notes changed, measure 2' }));
  expect(onShow).toHaveBeenCalledExactlyOnceWith(3840);
});
