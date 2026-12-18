import { screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { duetOpen, sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { MorePanel } from './MorePanel';

test('has what the bar of a phone has no room for', async () => {
  const onPencil = vi.fn();
  const { user, path, store } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={onPencil} />, {
    open: sampleOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('switch', { name: 'Beat marker' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^Sound/ }));
  expect(screen.getByRole('heading', { name: 'Sound' })).toHaveFocus();
  expect(screen.getByRole('slider', { name: 'Violin volume' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Back to More' }));
  await user.click(screen.getByRole('button', { name: /^Level/ }));
  await user.click(screen.getByRole('radio', { name: 'Expert' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ difficulty: 'Expert' });
  await user.click(screen.getByRole('button', { name: 'Back to More' }));
  await user.click(screen.getByRole('button', { name: /^Pencil/ }));
  expect(onPencil).toHaveBeenCalledOnce();
  // Out of the way of the music.
  expect(screen.queryByRole('switch', { name: 'Beat marker' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('link', { name: /^Compose/ })).toHaveAttribute('href', '/songs/winter/compose');
  await user.click(screen.getByRole('link', { name: /^Arrange/ }));
  expect(path()).toBe('/songs/winter/edit');
});

test('shows one of two violins at a time on a phone', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const { user, store } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={vi.fn()} />, {
    open: duetOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByRole('radio', { name: 'Violin 1' })).toBeChecked();
  expect(screen.queryByRole('radio', { name: 'Both' })).toBeNull();
  await user.click(screen.getByRole('radio', { name: 'Violin 2' }));
  // A computer still shows both of them.
  expect(store.changeSettings).toHaveBeenLastCalledWith({ violin: 2 });
  expect(screen.getByRole('link', { name: /^Compose/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^Sound/ }));
  await user.click(screen.getByRole('switch', { name: 'Violin 1' }));
  expect(store.changeSettings).toHaveBeenLastCalledWith({ muted: [1] });
  vi.unstubAllGlobals();
});

test('lists what opens something else first, and the switches after', async () => {
  const { user } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={vi.fn()} />, {
    open: duetOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  const sheet = within(screen.getByRole('dialog'));
  const rows = [
    sheet.getByRole('button', { name: /^Sound/ }),
    sheet.getByRole('button', { name: /^Pencil/ }),
    sheet.getByRole('link', { name: /^Arrange/ }),
    sheet.getByRole('link', { name: /^Compose/ }),
  ];
  const choices = [...sheet.getAllByRole('radio', { name: /^Violin/ }), ...sheet.getAllByRole('switch')];
  const isBefore = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  for (const [i, row] of rows.slice(1).entries()) expect(isBefore(rows[i], row)).toBe(true);
  for (const choice of choices) expect(isBefore(rows.at(-1)!, choice)).toBe(true);
});

test('opens the original in a new tab, when the song has a link', async () => {
  const { user } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={vi.fn()} />, {
    open: sampleOpen({ link: 'https://example.org/winter' }),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  const link = screen.getByRole('link', { name: 'View original' });
  expect(link).toHaveAttribute('href', 'https://example.org/winter');
  expect(link).toHaveAttribute('target', '_blank');
});

test('has no original to open without a link', async () => {
  const { user } = renderInApp(<MorePanel follow onFollow={vi.fn()} onPencil={vi.fn()} />, {
    open: sampleOpen(),
    path: '/songs/winter/practice',
  });
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.queryByRole('link', { name: 'View original' })).not.toBeInTheDocument();
});
