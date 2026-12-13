import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { SongDetailsForm } from './SongDetailsForm';

const setUp = (composer?: string) => {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  const form = <SongDetailsForm title="Northbound" composer={composer} onSave={onSave} onCancel={onCancel} />;
  return { ...renderInApp(form), onSave, onCancel };
};

test('starts with the whole name selected, ready to replace', async () => {
  const { user, onSave } = setUp('Noor Haddad');
  expect(screen.getByRole('textbox', { name: 'Song name' })).toHaveFocus();
  await user.keyboard('  Slow version ');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ title: 'Slow version', composer: 'Noor Haddad' });
});

test('changes who the song is by, or leaves it empty', async () => {
  const { user, onSave } = setUp();
  const by = screen.getByRole('textbox', { name: 'By' });
  await user.type(by, ' Noor Haddad {Enter}');
  expect(onSave).toHaveBeenLastCalledWith({ title: 'Northbound', composer: 'Noor Haddad' });
  await user.clear(by);
  await user.type(by, '{Enter}');
  expect(onSave).toHaveBeenLastCalledWith({ title: 'Northbound', composer: undefined });
});

test('keeps the old name rather than none', async () => {
  const { user, onSave } = setUp();
  await user.keyboard('   {Enter}');
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ title: 'Northbound', composer: undefined });
});

test('cancels with the button, or Escape in either field', async () => {
  const { user, onSave, onCancel } = setUp();
  await user.keyboard('{Escape}');
  await user.tab();
  await user.keyboard('{Escape}');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onCancel).toHaveBeenCalledTimes(3);
  expect(onSave).not.toHaveBeenCalled();
});
