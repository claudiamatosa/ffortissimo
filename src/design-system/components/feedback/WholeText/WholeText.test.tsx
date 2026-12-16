import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { WholeText } from './WholeText';

const NAME = 'Twenty-Four Progressive Lessons for the Violin';
const whole = () => screen.queryByTestId('whole-text');
const show = () => {
  const user = userEvent.setup();
  render(
    <div>
      <WholeText text={NAME} />
      <button type="button">Elsewhere</button>
    </div>,
  );
  return { user, words: screen.getByText(NAME) };
};

describe('when the words are cut', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
  });
  afterEach(() => void vi.restoreAllMocks());

  test('shows all of them on hover, only for the eyes, until the pointer leaves', async () => {
    const { user, words } = show();
    await user.hover(words);
    expect(whole()).toHaveTextContent(NAME);
    expect(whole()).toHaveAttribute('aria-hidden', 'true');
    await user.unhover(words);
    expect(whole()).not.toBeInTheDocument();
  });

  test('shows them on a tap, and hides them on the next', async () => {
    const { user, words } = show();
    await user.pointer({ keys: '[TouchA]', target: words });
    expect(whole()).toBeInTheDocument();
    await user.pointer({ keys: '[TouchA]', target: words });
    expect(whole()).not.toBeInTheDocument();
  });

  test('hides them on a tap elsewhere, and with Escape', async () => {
    const { user, words } = show();
    await user.pointer({ keys: '[TouchA]', target: words });
    await user.pointer({ keys: '[TouchA]', target: screen.getByRole('button') });
    expect(whole()).not.toBeInTheDocument();
    await user.pointer({ keys: '[TouchA]', target: words });
    await user.keyboard('{Escape}');
    expect(whole()).not.toBeInTheDocument();
  });

  test('keeps them on a click with a mouse', async () => {
    const { user, words } = show();
    await user.click(words);
    expect(whole()).toBeInTheDocument();
  });
});

test('shows nothing more when the words fit', async () => {
  const { user, words } = show();
  await user.hover(words);
  await user.click(words);
  expect(whole()).not.toBeInTheDocument();
});
