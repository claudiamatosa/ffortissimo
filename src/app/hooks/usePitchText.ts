import { noteName } from '@/app/noteNames';
import { useOpenProject } from '@/core/project/projectStore';
import { spell } from '@/core/score/spelling';
import type { Alter } from '@/core/score/types';
import { useT } from '@/i18n/useT';

/** Names for pitches, as they are written in the score. */
export function usePitchText() {
  const t = useT();
  const { fifths } = useOpenProject().score.key;
  /** The name without the octave. */
  const letter = (midi: number, alter?: Alter) => noteName(t, fifths, midi, alter);
  return {
    letter,
    pitch: (midi: number, alter?: Alter) => `${letter(midi, alter)}${spell(midi, fifths, alter).octave}`,
  };
}
