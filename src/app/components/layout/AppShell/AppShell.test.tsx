import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { AppShell } from './AppShell';

test('frames a page with its title and what can be done, and names the window', () => {
  renderInApp(
    <AppShell title="Add music" intro="Intro" actions={<button type="button">Open</button>}>
      Content
    </AppShell>,
  );
  expect(screen.getByRole('main')).toHaveTextContent('Content');
  expect(screen.getByRole('heading', { level: 1, name: 'Add music' })).not.toHaveAttribute('translate');
  expect(screen.getByRole('banner')).toContainElement(screen.getByRole('button', { name: 'Open' }));
  expect(document.title).toBe('Add music · ffortissimo');
});

test('leads back to the songs, and never translates the name of one', async () => {
  const { user, path } = renderInApp(
    <AppShell title="Winter Song" songTitle intro="Intro">
      Content
    </AppShell>,
    { path: '/add' },
  );
  expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('translate', 'no');
  await user.click(screen.getByRole('link', { name: 'Your songs' }));
  expect(path()).toBe('/');
});
