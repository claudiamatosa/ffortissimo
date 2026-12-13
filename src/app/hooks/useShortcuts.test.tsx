import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { useShortcutSetting, useShortcuts } from './useShortcuts';

const add = vi.fn();
function Page() {
  useShortcuts({ a: add });
  const [on, setOn] = useShortcutSetting();
  return (
    <>
      <input aria-label="Name" />
      <button type="button" onClick={() => setOn(!on)}>
        {on ? 'On' : 'Off'}
      </button>
    </>
  );
}
beforeEach(() => {
  add.mockClear();
  localStorage.clear();
});

test('does something when one letter is pressed, capital or not', async () => {
  render(<Page />);
  await userEvent.keyboard('aA');
  expect(add).toHaveBeenCalledTimes(2);
});

test('leaves typing and the shortcuts of the browser alone', async () => {
  render(<Page />);
  await userEvent.type(screen.getByLabelText('Name'), 'a');
  await userEvent.keyboard('{Tab}{Meta>}a{/Meta}{Control>}a{/Control}{Alt>}a{/Alt}');
  expect(add).not.toHaveBeenCalled();
});

test('waits while a dialog asks something', async () => {
  render(
    <>
      <Page />
      <dialog open>Sure?</dialog>
    </>,
  );
  await userEvent.keyboard('a');
  expect(add).not.toHaveBeenCalled();
});

test('can be switched off, also for the next visit', async () => {
  const { unmount } = render(<Page />);
  await userEvent.click(screen.getByRole('button', { name: 'On' }));
  await userEvent.keyboard('a');
  unmount();
  render(<Page />);
  expect(screen.getByRole('button', { name: 'Off' })).toBeInTheDocument();
  await userEvent.keyboard('a');
  expect(add).not.toHaveBeenCalled();
});

test('lets Space press a button that has the keyboard', async () => {
  const play = vi.fn();
  function Player() {
    useShortcuts({ ' ': play });
    return <button type="button">Something else</button>;
  }
  render(<Player />);
  await userEvent.keyboard(' ');
  expect(play).toHaveBeenCalledOnce();
  await userEvent.tab();
  await userEvent.keyboard(' ');
  expect(play).toHaveBeenCalledOnce();
});
