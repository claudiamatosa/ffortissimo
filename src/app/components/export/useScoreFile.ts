import { partNames } from '@/app/partNames';
import { useOpenProject } from '@/core/project/projectStore';
import { type Help, toMusicXml } from '@/core/score/musicxml';
import { useT } from '@/i18n/useT';
import { fileSlug } from '@/shared/format';

/** Writes the open score for a file, with or without help for playing it. */
export function useScoreFile() {
  const t = useT();
  const { project, score } = useOpenProject();
  const { title, settings } = project;
  return {
    /** Without the ending. */
    name: `${fileSlug(title)}-${settings.difficulty.toLowerCase()}`,
    write: (help?: Help) => toMusicXml(score, title, partNames(t, score), help),
  };
}
