import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { PageMenu } from './PageMenu';

test('says what it changes and what is chosen, and lets a choice close it', async () => {
  const { user } = renderInApp(
    <PageMenu name="Key" value="D major">
      {(close) => (
        <button type="button" onClick={close}>
          G major
        </button>
      )}
    </PageMenu>,
  );
  await user.click(screen.getByRole('button', { name: 'Key, D major' }));
  await user.click(screen.getByRole('button', { name: 'G major' }));
  expect(screen.queryByRole('button', { name: 'G major' })).not.toBeInTheDocument();
});
