import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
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

test('can be headed by what it is about, until it is collapsed', async () => {
  render(
    <SidePanel title="Selected note" heading={<h2>Quarter note</h2>} collapse="Collapse" expand="Open">
      Pitch
    </SidePanel>,
  );
  expect(screen.getByRole('complementary', { name: 'Selected note' })).toBeInTheDocument();
  expect(screen.getByRole('heading')).toHaveTextContent('Quarter note');
  await userEvent.click(screen.getByRole('button', { name: 'Collapse' }));
  expect(screen.getByRole('heading')).toHaveTextContent('Selected note');
});

test('opens and collapses with the page, when the page decides', async () => {
  const onOpen = vi.fn();
  const panel = (open: boolean) => (
    <SidePanel title="Add" collapse="Collapse" expand="Open" open={open} onOpen={onOpen}>
      Tools
    </SidePanel>
  );
  const { rerender } = render(panel(false));
  expect(screen.getByRole('complementary')).not.toHaveTextContent('Tools');
  await userEvent.click(screen.getByRole('button', { name: 'Open' }));
  expect(onOpen).toHaveBeenLastCalledWith(true);
  expect(screen.getByRole('complementary')).not.toHaveTextContent('Tools');
  rerender(panel(true));
  await userEvent.click(screen.getByRole('button', { name: 'Collapse' }));
  expect(onOpen).toHaveBeenLastCalledWith(false);
});
