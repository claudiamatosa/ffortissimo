import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ScoreSheet } from './ScoreSheet';

test('heads the music with the song and what is beside it', () => {
  render(
    <ScoreSheet label="Full score" title="Winter Song" start="Beginner" end="8 measures" footer="A message">
      Notes
    </ScoreSheet>,
  );
  expect(screen.getByRole('region', { name: 'Full score' })).toHaveTextContent(
    'BeginnerWinter Song8 measuresNotesA message',
  );
  expect(screen.getByRole('heading', { name: 'Winter Song' })).toHaveAttribute('translate', 'no');
});

test('lets the keyboard reach the part that scrolls, where it has a name', () => {
  const onKeyDown = vi.fn();
  render(
    <ScoreSheet full label="Full score" title="Winter Song" scroll="Score, scrollable" onKeyDown={onKeyDown}>
      Notes
    </ScoreSheet>,
  );
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  const area = screen.getByRole('region', { name: 'Score, scrollable' });
  expect(area).toHaveAttribute('tabindex', '0');
  fireEvent.keyDown(area, { key: 'ArrowRight' });
  expect(onKeyDown).toHaveBeenCalledOnce();
});
