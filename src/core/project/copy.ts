import type { Project } from './types';

type Copied = Pick<Project, 'copy'>;

/** The latest score is also in a file. */
export const isCopied = ({ copy }: Copied) => Boolean(copy && !copy.changed);

/** Right after a file was saved, or a song was opened from one. */
export const withCopy = <T extends Copied>(song: T): T => ({ ...song, copy: { at: Date.now() } });

/** After a change that the last file doesn't have. */
export const outdated = <T extends Copied>(song: T): T =>
  song.copy && !song.copy.changed ? { ...song, copy: { ...song.copy, changed: true } } : song;
