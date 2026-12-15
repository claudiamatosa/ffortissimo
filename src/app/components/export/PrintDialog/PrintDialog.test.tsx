import { screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { scorePdf } from '@/app/components/export/scorePdf';
import type { PencilMark } from '@/core/score/marks';
import { download } from '@/shared/download';
import { duetOpen, sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { PrintDialog } from './PrintDialog';

vi.mock('@/shared/download', () => ({ download: vi.fn() }));
vi.mock('@/app/components/export/scorePdf', () => ({ scorePdf: vi.fn() }));
beforeEach(() => void vi.clearAllMocks());

const marks: PencilMark[] = [{ id: 1, colour: 'red', kind: 'words', at: 0, by: [0, 7], text: 'soft' }];
const setUp = () => {
  const onClose = vi.fn();
  const settings = { difficulty: 'Expert', accompaniment: 'none', position: 0 } as const;
  return {
    onClose,
    ...renderInApp(<PrintDialog onClose={onClose} />, { open: { ...sampleOpen({ settings }), marks } }),
  };
};
const save = () => screen.getByRole('button', { name: 'Save as PDF' });
const printed = () => vi.mocked(scorePdf).mock.lastCall![0];

test('prints strings and finger numbers, named after the song and level', async () => {
  const made = new Blob();
  vi.mocked(scorePdf).mockResolvedValue(made);
  const { user, onClose } = setUp();
  await user.click(save());
  expect(printed()).toContain('<text>D</text>');
  expect(printed()).toContain('<fingering>');
  // Note names only when asked.
  expect(printed()).not.toContain('<lyric number="1">');
  expect(vi.mocked(scorePdf).mock.lastCall![1]).toEqual(marks);
  expect(download).toHaveBeenCalledExactlyOnceWith('winter-song-expert.pdf', made);
  expect(onClose).toHaveBeenCalledOnce();
});

test('leaves out what is switched off', async () => {
  vi.mocked(scorePdf).mockResolvedValue(new Blob());
  const { user, store } = setUp();
  await user.click(screen.getByRole('switch', { name: 'Strings' }));
  await user.click(screen.getByRole('switch', { name: 'Finger numbers' }));
  await user.click(screen.getByRole('switch', { name: 'Pencil marks' }));
  await user.click(save());
  expect(printed()).not.toContain('<text>D</text>');
  expect(printed()).not.toContain('<fingering>');
  expect(vi.mocked(scorePdf).mock.lastCall![1]).toEqual([]);
  // Only for this print, not on the music.
  expect(store.changeSettings).not.toHaveBeenCalled();
});

test('prints note names when asked, in the order of Playing help', async () => {
  vi.mocked(scorePdf).mockResolvedValue(new Blob());
  const { user } = setUp();
  const [fingers, names, pencil] = ['Finger numbers', 'Note names', 'Pencil marks'].map((name) =>
    screen.getByRole('switch', { name }),
  );
  expect(names).not.toBeChecked();
  expect(fingers.compareDocumentPosition(names)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(names.compareDocumentPosition(pencil)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  await user.click(screen.getByRole('switch', { name: 'Note names' }));
  await user.click(save());
  expect(printed()).toContain('<lyric number="1">');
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

test('prints both of two violins, or one with its own pencil marks', async () => {
  vi.mocked(scorePdf).mockResolvedValue(new Blob());
  const second: PencilMark = { ...marks[0], id: 2, violin: 2 };
  const show = () =>
    renderInApp(<PrintDialog onClose={vi.fn()} />, { open: { ...duetOpen(), marks: [...marks, second] } });
  const { user, unmount } = show();
  const parts = () => [...printed().matchAll(/<part-name>(.*?)</g)].map(([, name]) => name);
  await user.click(save());
  expect(parts()).toEqual(['Violin 1', 'Violin 2']);
  expect(vi.mocked(scorePdf).mock.lastCall![1]).toHaveLength(2);
  unmount();
  show();
  await user.click(screen.getByRole('radio', { name: 'Violin 2' }));
  await user.click(save());
  expect(parts()).toEqual(['Violin 2']);
  expect(printed()).toContain('<octave>4</octave>');
  expect(printed()).not.toContain('<octave>5</octave>');
  expect(vi.mocked(scorePdf).mock.lastCall![1]).toEqual([{ ...marks[0], id: 2 }]);
  expect(vi.mocked(download).mock.lastCall![0]).toBe('new-song-beginner-violin-2.pdf');
});
