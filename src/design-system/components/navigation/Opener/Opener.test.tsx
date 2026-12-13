import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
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
