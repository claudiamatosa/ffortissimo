import { screen } from '@testing-library/react';
import { beforeEach, expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { ShortcutsBar } from './ShortcutsBar';

beforeEach(() => localStorage.clear());
const bar = <ShortcutsBar shortcuts={[{ keys: 'A', does: 'add music' }]}>9 songs</ShortcutsBar>;

test('shows what each key does', () => {
  renderInApp(bar);
  expect(screen.getByText('A')).toBeInTheDocument();
  expect(screen.getByText('add music')).toBeInTheDocument();
  expect(screen.getByText('9 songs')).toBeInTheDocument();
});

test('shows no keys once they are switched off', () => {
  localStorage.setItem('shortcuts', 'off');
  renderInApp(bar);
  expect(screen.queryByText('add music')).not.toBeInTheDocument();
  expect(screen.getByText('9 songs')).toBeInTheDocument();
});
