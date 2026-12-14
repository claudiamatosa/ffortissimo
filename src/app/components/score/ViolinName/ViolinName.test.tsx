import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import english from '@/i18n/en.json';
import { I18nProvider } from '@/i18n/I18nProvider';
import { ViolinName } from './ViolinName';

const show = (over = {}) => {
  const calls = { onOpen: vi.fn(), onMute: vi.fn() };
  render(
    <I18nProvider locale="en" messages={english}>
      <ViolinName name="Violin 1" open={false} muted={false} {...calls} {...over} />
    </I18nProvider>,
  );
  return calls;
};

test('opens and mutes a violin, and shows which is which', async () => {
  const { onOpen, onMute } = show({ muted: true });
  await userEvent.click(screen.getByRole('button', { name: 'Violin 1', pressed: false }));
  await userEvent.click(screen.getByRole('button', { name: 'Mute Violin 1', pressed: true }));
  expect([onOpen, onMute].map((f) => f.mock.calls.length)).toEqual([1, 1]);
});
