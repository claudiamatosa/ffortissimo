import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import type { Violins } from '@/app/components/editor/useViolins';
import english from '@/i18n/en.json';
import { I18nProvider } from '@/i18n/I18nProvider';
import { ViolinNames } from './ViolinNames';

const violins = {
  open: 2,
  areTwo: true,
  nameOf: (violin) => `Violin ${violin}`,
  isMuted: (violin) => violin === 1,
  choose: vi.fn(),
  goToOther: vi.fn(),
  toggleMute: vi.fn(),
  add: vi.fn(),
  remove: vi.fn(),
} satisfies Violins;
const measure = (start: number, top: number) => ({
  start,
  end: start + 1,
  left: 0,
  right: 100,
  inner: 0,
  top,
  gap: 10,
  bottom: top + 150,
});
const show = (props = {}) =>
  render(
    <I18nProvider locale="en" messages={english}>
      <ViolinNames violins={violins} measures={[measure(0, 40), measure(1, 40), measure(2, 300)]} {...props} />
    </I18nProvider>,
  );

test('has buttons at the first line of music, and only names at the others', () => {
  show();
  expect(screen.getByRole('button', { name: 'Violin 2', pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mute Violin 1', pressed: true })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^Violin/ })).toHaveLength(2);
  const names = screen.getAllByText(/^Violin \d$/, { selector: 'span' });
  expect(names.map((name) => name.style.top)).toEqual(['300px', '410px']);
  expect(screen.getByRole('group', { name: 'Violins' })).toHaveStyle({ top: '40px' });
  expect(screen.getByText('Violin 2 is open')).toBeInTheDocument();
});

test('can’t be used while recording, and waits for the music to be drawn', () => {
  const { unmount } = show({ locked: true });
  for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
  unmount();
  show({ measures: [] });
  expect(screen.queryByRole('group')).toBeNull();
});
