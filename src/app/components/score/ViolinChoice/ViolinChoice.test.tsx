import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import english from '@/i18n/en.json';
import { I18nProvider } from '@/i18n/I18nProvider';
import { ViolinChoice } from './ViolinChoice';

test.each([
  [true, ['Violin 1', 'Violin 2', 'Both']],
  [false, ['Violin 1', 'Violin 2']],
])('offers each violin, and both where there is room: %s', async (withBoth, names) => {
  const onChange = vi.fn();
  render(
    <I18nProvider locale="en" messages={english}>
      <ViolinChoice value={1} withBoth={withBoth} onChange={onChange} />
    </I18nProvider>,
  );
  expect(screen.getAllByRole('radio').map((radio) => radio.closest('label')?.textContent)).toEqual(names);
  expect(screen.getByRole('radio', { name: 'Violin 1' })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: 'Violin 2' }));
  expect(onChange).toHaveBeenLastCalledWith(2);
  if (!withBoth) return;
  await userEvent.click(screen.getByRole('radio', { name: 'Both' }));
  expect(onChange).toHaveBeenLastCalledWith('both');
});
