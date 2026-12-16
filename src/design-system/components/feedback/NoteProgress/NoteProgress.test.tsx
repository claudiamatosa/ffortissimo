import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { NoteProgress } from './NoteProgress';

test('says what is on its way, with notes that only show it', () => {
  const { container } = render(<NoteProgress label="Opening your song…" />);
  expect(screen.getByRole('status')).toHaveTextContent('Opening your song…');
  const drawing = container.querySelector('svg')!;
  expect(drawing).toHaveAttribute('aria-hidden', 'true');
  expect(drawing.querySelectorAll('[data-note]')).toHaveLength(5);
});
