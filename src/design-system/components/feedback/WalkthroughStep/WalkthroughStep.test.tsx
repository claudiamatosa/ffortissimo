import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { WalkthroughStep } from './WalkthroughStep';

const setUp = (props: Partial<Parameters<typeof WalkthroughStep>[0]> = {}) => {
  const onClose = vi.fn();
  render(
    <WalkthroughStep
      counter="Practice · 1 of 5"
      title="Playing along"
      close="End the walkthrough"
      onClose={onClose}
      actions={<button type="button">Next</button>}
      {...props}
    >
      Press play to follow the notes.
    </WalkthroughStep>,
  );
  return { onClose, dialog: screen.getByRole('dialog', { name: 'Playing along' }) };
};

test('says where the walkthrough is and what this part is for', () => {
  const { dialog } = setUp();
  expect(dialog).toHaveAccessibleDescription('Press play to follow the notes.');
  expect(dialog).toHaveTextContent('Practice · 1 of 5');
  expect(screen.getByRole('button', { name: 'Next' })).toBeVisible();
  expect(screen.queryByTestId('walkthrough-ring')).not.toBeInTheDocument();
});

test('ends with the cross or Escape', async () => {
  const { dialog, onClose } = setUp();
  await userEvent.click(screen.getByRole('button', { name: 'End the walkthrough' }));
  expect(onClose).toHaveBeenCalledOnce();
  fireEvent(dialog, new Event('cancel'));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test('puts a ring around the part of the page it is about', () => {
  setUp({ target: { top: 100, left: 100, width: 200, height: 50 } });
  expect(screen.getByTestId('walkthrough-ring')).toHaveStyle({
    top: '94px',
    left: '94px',
    width: '212px',
    height: '62px',
  });
});

test('the card before the first stop has no counter and no cross', () => {
  setUp({ counter: undefined, close: undefined });
  expect(screen.queryByText('Practice · 1 of 5')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'End the walkthrough' })).not.toBeInTheDocument();
});

test('starts on the button that goes on, so that Enter goes through the walkthrough', () => {
  setUp({
    actions: (
      <>
        <button type="button">Back</button>
        <button type="button">Next</button>
      </>
    ),
  });
  expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
});
