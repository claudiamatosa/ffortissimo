import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Logo } from './Logo';

test('reads as the whole name, though the first two letters are drawn', () => {
  render(<Logo />);
  expect(screen.getByRole('img', { name: 'ffortissimo' })).toHaveTextContent('ortissimo');
});
