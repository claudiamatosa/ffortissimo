import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { SidePanel } from './SidePanel';

test('collapses to a tab, and opens again with the same button', async () => {
  render(
    <SidePanel title="Playing help" collapse="Collapse Playing help" expand="Open Playing help">
      Fingers
    </SidePanel>,
  );
  const panel = screen.getByRole('complementary', { name: 'Playing help' });
  expect(panel).toHaveTextContent('Fingers');
  await userEvent.click(screen.getByRole('button', { name: 'Collapse Playing help' }));
  expect(panel).not.toHaveTextContent('Fingers');
  expect(screen.getByRole('button', { name: 'Open Playing help' })).toHaveFocus();
  await userEvent.click(screen.getByRole('button', { name: 'Open Playing help' }));
  expect(panel).toHaveTextContent('Fingers');
});
