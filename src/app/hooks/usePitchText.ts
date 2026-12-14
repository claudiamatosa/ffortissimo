import { useOpenProject } from '@/core/project/projectStore';
import { spell } from '@/core/score/spelling';
import type { Alter } from '@/core/score/types';
import type { MessageId } from '@/i18n/locales';
import { useT } from '@/i18n/useT';

const NATURALS = [0, 2, 4, 5, 7, 9, 11];
const SIGNS = { '-1': '♭', 0: '', 1: '♯' };

/** Names for pitches, as they are written in the score. */
export function usePitchText() {
  const t = useT();
  const { score } = useOpenProject();
  /** The name without the octave. */
  const letter = (midi: number, alter?: Alter) => {
    const spelling = spell(midi, score.key.fifths, alter);
    return `${t(`note.${NATURALS[spelling.letter]}` as MessageId)}${SIGNS[spelling.alter]}`;
  };
  return {
    letter,
    pitch: (midi: number, alter?: Alter) => `${letter(midi, alter)}${spell(midi, score.key.fifths, alter).octave}`,
  };
}
