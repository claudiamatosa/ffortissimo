import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { savedSongs } from '@/test/songs';
import { SongsStorage } from './SongsStorage';

test('says how many songs there are and the space they take', () => {
  renderInApp(<SongsStorage />, { songs: savedSongs() });
  expect(screen.getByRole('heading', { name: '4 songs use 24 MB' })).toBeInTheDocument();
});

test('stays away without songs', () => {
  renderInApp(<SongsStorage />, { songs: [] });
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});
