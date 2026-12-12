import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderInApp } from '@/test/renderInApp';
import { FullScreenScore } from './FullScreenScore';

test('shows the name, the score and the playback bar, and nothing else', async () => {
  const onClose = vi.fn();
  const { user } = renderInApp(
    <FullScreenScore onClose={onClose} transport={<p>Playback bar</p>}>
      <p>Score</p>
    </FullScreenScore>,
    { open: sampleOpen() },
  );
  expect(screen.getByRole('banner')).toHaveTextContent('Winter Song');
  expect(screen.getByRole('main')).toHaveTextContent('ScorePlayback bar');
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  expect(document.title).toBe('Practice Winter Song · Counterpoint');
  await user.click(screen.getByRole('button', { name: 'Close full screen' }));
  expect(onClose).toHaveBeenCalledOnce();
});
