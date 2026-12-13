import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { SaveStatus } from './SaveStatus';

test.each([
  ['saved', 'Only in this browser'],
  ['saving', 'Saving…'],
  ['no-space', 'Not saved'],
  ['blocked', 'Not saved'],
] as const)('says "%s" in words, beside the way to save a copy', async (saving, text) => {
  const { user, store } = renderInApp(<SaveStatus />, { saving });
  expect(screen.getByText(text)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Save a copy' }));
  expect(store.saveFile).toHaveBeenCalledOnce();
});
