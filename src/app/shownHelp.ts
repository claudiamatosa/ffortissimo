import type { PracticeSettings } from '@/core/project/types';
import type { Help } from '@/core/score/musicxml';
import type { Score } from '@/core/score/types';
import type { useT } from '@/i18n/useT';
import { noteName } from './noteNames';

type Shown = Pick<PracticeSettings, 'strings' | 'noteNames'> & Pick<Help, 'fingers'>;

/** What is written around the notes on the page, from the switches in Playing help. */
export const shownHelp = (
  t: ReturnType<typeof useT>,
  { key: { fifths } }: Pick<Score, 'key'>,
  { fingers = true, strings = true, noteNames = false }: Shown = {},
): Help => ({
  fingers,
  strings,
  letters: true,
  ...(noteNames && { names: ({ midi, alter }) => noteName(t, fifths, midi, alter) }),
});
