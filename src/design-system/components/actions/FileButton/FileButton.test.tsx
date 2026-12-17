import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { FileButton } from './FileButton';

test('hands over the chosen file, and the same one again', async () => {
  const onFile = vi.fn();
  render(
    <FileButton accept=".mp3" icon="upload" onFile={onFile}>
      Choose file
    </FileButton>,
  );
  const input = screen.getByLabelText<HTMLInputElement>('Choose file');
  expect(input).toHaveAttribute('accept', '.mp3');
  const file = new File(['x'], 'song.mp3');
  await userEvent.upload(input, file);
  expect(input.value).toBe('');
  await userEvent.upload(input, file);
  expect(onFile.mock.calls).toEqual([[file], [file]]);
});

test('lets every file be chosen on an iPhone, where files with endings such as .musicxml are greyed out', () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
  render(
    <FileButton accept=".musicxml,.pdf" onFile={vi.fn()}>
      Choose file
    </FileButton>,
  );
  expect(screen.getByLabelText('Choose file')).not.toHaveAttribute('accept');
  vi.restoreAllMocks();
});
