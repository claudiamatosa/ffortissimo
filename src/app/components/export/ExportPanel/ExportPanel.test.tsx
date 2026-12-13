import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { ExportPanel } from './ExportPanel';

test('opens and closes with Cmd E, and leaves the letter alone', () => {
  renderInApp(<ExportPanel />, { open: sampleOpen() });
  const button = screen.getByRole('button', { name: 'Export' });
  fireEvent.keyDown(document, { key: 'e' });
  expect(button).toHaveAttribute('aria-expanded', 'false');
  fireEvent.keyDown(document, { key: 'e', metaKey: true });
  expect(button).toHaveAttribute('aria-expanded', 'true');
  fireEvent.keyDown(document, { key: 'e', ctrlKey: true });
  expect(button).toHaveAttribute('aria-expanded', 'false');
});
