/** The ways to work on a song, in the order they are shown. */
const MODES = [
  { page: 'practice', label: 'mode.practice' },
  { page: 'edit', label: 'mode.arrange' },
  { page: 'compose', label: 'mode.compose' },
] as const;

/** Only songs from an empty page can be composed, as the measures of others follow a recording or a file. */
export const modesFor = ({ written }: { written?: boolean }) =>
  MODES.filter(({ page }) => page !== 'compose' || written);
