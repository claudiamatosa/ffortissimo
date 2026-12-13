import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { SoundPanel } from './SoundPanel';

test('says what is heard, and opens on the choices', async () => {
  const { user } = renderInApp(<SoundPanel />, { open: sampleOpen() });
  await user.click(screen.getByRole('button', { name: 'Sound, Backing + metronome' }));
  expect(screen.getByRole('radio', { name: 'Backing' })).toBeChecked();
});
