import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { OriginalLink } from './OriginalLink';

test('opens the original in a new tab, telling the other site nothing', () => {
  renderInApp(<OriginalLink link="https://imslp.org/wiki/Minuet_in_G" />);
  const link = screen.getByRole('link', { name: 'View original' });
  expect(link).toHaveAttribute('href', 'https://imslp.org/wiki/Minuet_in_G');
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test.each([undefined, '', 'javascript:alert(1)', 'imslp.org'])('shows nothing for %s', (link) => {
  renderInApp(<OriginalLink link={link} />);
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});
