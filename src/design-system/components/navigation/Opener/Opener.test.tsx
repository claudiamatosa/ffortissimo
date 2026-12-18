import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { Opener } from './Opener';

const show = () =>
  render(
    <>
      <Opener name="Filters" button="Filters">
        {(close) => (
          <button type="button" onClick={close}>
            Clear
          </button>
        )}
      </Opener>
      <p>Elsewhere</p>
    </>,
  );
const opener = () => screen.getByRole('button', { name: 'Filters' });
const sheet = () => screen.queryByRole('group', { name: 'Filters' });

test('opens and closes with its button', async () => {
  show();
  expect(opener()).toHaveAttribute('aria-expanded', 'false');
  expect(sheet()).not.toBeInTheDocument();
  await userEvent.click(opener());
  expect(opener()).toHaveAttribute('aria-expanded', 'true');
  expect(sheet()).toBeInTheDocument();
  await userEvent.click(opener());
  expect(sheet()).not.toBeInTheDocument();
});

test('closes with Escape, and puts the keyboard back on the button', async () => {
  show();
  await userEvent.click(opener());
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  expect(sheet()).not.toBeInTheDocument();
  expect(opener()).toHaveFocus();
});

test('closes when something else is pressed, or when a choice asks for it', async () => {
  show();
  await userEvent.click(opener());
  await userEvent.click(screen.getByText('Elsewhere'));
  expect(sheet()).not.toBeInTheDocument();
  await userEvent.click(opener());
  await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(sheet()).not.toBeInTheDocument();
});

test('closes with Escape where pressing a button gives it no focus, as in Safari', async () => {
  show();
  await userEvent.click(opener());
  opener().blur();
  await userEvent.keyboard('{Escape}');
  expect(sheet()).not.toBeInTheDocument();
  expect(opener()).toHaveFocus();
});

test('opens in the middle of the window on phones, when asked to', async () => {
  const media = vi
    .spyOn(globalThis, 'matchMedia')
    .mockImplementation(
      (query) =>
        ({ matches: query === '(max-width: 700px)', addEventListener() {}, removeEventListener() {} }) as never,
    );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 150,
    right: 194,
    top: 700,
    bottom: 744,
  } as DOMRect);
  render(
    <Opener name="Settings" button="Settings" centred>
      {() => <p>Inside</p>}
    </Opener>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
  // From 50 px, which is 100 px to the left of the opener.
  expect(screen.getByRole('group', { name: 'Settings' })).toHaveStyle({ left: '-100px' });
  media.mockRestore();
  vi.restoreAllMocks();
});

test('moves only as far as it takes to cover a button near the edge, and joins it there', async () => {
  vi.spyOn(globalThis, 'matchMedia').mockImplementation(
    () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) as never,
  );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(358);
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(390);
  // The gear, at the right of a phone, a little past where a sheet in the middle would end.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 336,
    right: 380,
    top: 790,
    bottom: 834,
  } as DOMRect);
  render(
    <Opener name="Settings" button="Settings" centred>
      {() => <p>Inside</p>}
    </Opener>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
  // From 22 to 380: 6 px off the middle, ending with the button.
  expect(screen.getByRole('group', { name: 'Settings' })).toHaveStyle({ left: '-314px' });
  expect(screen.getByRole('button', { name: 'Settings' }).parentElement!.className).toMatch(/flush/);
  vi.restoreAllMocks();
});

test('stays by its button where it isn’t asked to move', async () => {
  render(
    <Opener name="Settings" button="Settings">
      {() => <p>Inside</p>}
    </Opener>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
  expect(screen.getByRole('group', { name: 'Settings' }).style.left).toBe('');
});
