import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { TopBar } from './TopBar';

test('lets the keyboard skip to the page', async () => {
  const { user } = renderInApp(
    <>
      <TopBar actions={<button type="button">Export</button>}>fortissimo</TopBar>
      <main id="content" tabIndex={-1} />
    </>,
  );
  expect(screen.getByRole('banner')).toHaveTextContent('fortissimo');
  await user.tab();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('main')).toHaveFocus();
});
