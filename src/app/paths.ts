export const PATHS = {
  songs: '/',
  import: '/add',
  processing: '/processing',
  ready: '/songs/:id/ready',
  edit: '/songs/:id/edit',
  practice: '/songs/:id/practice',
} as const;

export type SongPage = 'ready' | 'edit' | 'practice';

/** Each song's pages carry its ID, so refreshing or returning later opens the same song. */
export const songPath = (id: string, page: SongPage) => PATHS[page].replace(':id', encodeURIComponent(id));
