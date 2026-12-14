import { useMemo } from 'react';
import type { Shown } from '@/app/components/score/ViolinChoice/ViolinChoice';
import { shownHelp } from '@/app/shownHelp';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { toMusicXml } from '@/core/score/musicxml';
import { openViolin } from '@/core/score/violins';
import { useT } from '@/i18n/useT';
import { SMALL_SCREEN, useMediaQuery } from '@/shared/useMediaQuery';

/** Which violins are on the page in Practice, and the music of those. Two staves leave too little of it on a phone. */
export function useShownViolins() {
  const t = useT();
  const { changeSettings } = useProjectStore();
  const { project, score, musicXml } = useOpenProject();
  const isSmall = useMediaQuery(SMALL_SCREEN);
  const { title, settings } = project;
  const { fingers, strings, noteNames, onlyOpen = false } = settings;
  const open = openViolin(score);
  const isOne = Boolean(score.other) && (onlyOpen || isSmall);
  const one = useMemo(() => {
    if (!isOne) return undefined;
    const { other: _, ...alone } = score;
    return toMusicXml(
      alone,
      title,
      t('violins.name', { violin: open }),
      shownHelp(t, alone, { fingers, strings, noteNames }),
    );
  }, [isOne, score, title, open, fingers, strings, noteNames, t]);
  return {
    musicXml: one ?? musicXml,
    areTwo: Boolean(score.other),
    /** Both staves are on the page. */
    areBoth: Boolean(score.other) && !isOne,
    shown: (isOne ? open : 'both') satisfies Shown as Shown,
    canShowBoth: !isSmall,
    show: (shown: Shown) =>
      changeSettings(shown === 'both' ? { onlyOpen: false } : { violin: shown, ...(!isSmall && { onlyOpen: true }) }),
  };
}
