import { screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { scorePdf } from '@/app/components/export/scorePdf';
import { download } from '@/shared/download';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { PrintDialog } from './PrintDialog';

vi.mock('@/shared/download', () => ({ download: vi.fn() }));
vi.mock('@/app/components/export/scorePdf', () => ({ scorePdf: vi.fn() }));
beforeEach(() => void vi.clearAllMocks());

const setUp = () => {
  const onClose = vi.fn();
  const settings = { difficulty: 'Expert', accompaniment: 'none', position: 0 } as const;
  return { onClose, ...renderInApp(<PrintDialog onClose={onClose} />, { open: sampleOpen({ settings }) }) };
};
const save = () => screen.getByRole('button', { name: 'Save as PDF' });
const printed = () => vi.mocked(scorePdf).mock.lastCall![0];

test('prints strings and finger numbers, named after the song and level', async () => {
  const made = new Blob();
  vi.mocked(scorePdf).mockResolvedValue(made);
  const { user, onClose } = setUp();
  await user.click(save());
  expect(printed()).toContain('D string');
  expect(printed()).toContain('<fingering>');
  expect(download).toHaveBeenCalledExactlyOnceWith('winter-song-expert.pdf', made);
  expect(onClose).toHaveBeenCalledOnce();
});

test('leaves out what is switched off', async () => {
  vi.mocked(scorePdf).mockResolvedValue(new Blob());
  const { user, store } = setUp();
  await user.click(screen.getByRole('switch', { name: 'Strings' }));
  await user.click(screen.getByRole('switch', { name: 'Finger numbers' }));
  await user.click(save());
  expect(printed()).not.toContain('D string');
  expect(printed()).not.toContain('<fingering>');
  // Only for this print, not on the music.
  expect(store.changeSettings).not.toHaveBeenCalled();
});

test('makes one PDF at a time, and stays open when it fails', async () => {
  let fail!: (error: Error) => void;
  vi.mocked(scorePdf).mockReturnValue(
    new Promise((_, reject) => {
      fail = reject;
    }),
  );
  const { user, onClose } = setUp();
  await user.click(save());
  expect(screen.getByRole('button', { name: 'Making the PDF…' })).toBeDisabled();
  fail(new Error('no memory'));
  expect(await screen.findByRole('alert')).toHaveTextContent('The PDF couldn’t be made');
  expect(save()).toBeEnabled();
  expect(download).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});
