import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import type { Violin } from '@/core/score/types';
import { openViolin } from '@/core/score/violins';
import { useT } from '@/i18n/useT';

/** Which violins a song has, which one is open, and which are heard. */
export function useViolins() {
  const t = useT();
  const { changeSettings } = useProjectStore();
  const { project, score } = useOpenProject();
  const { muted = [] } = project.settings;
  const open = openViolin(score);
  return {
    open,
    areTwo: Boolean(score.other),
    nameOf: (violin: Violin) => t('violins.name', { violin }),
    choose: (violin: Violin) => {
      if (violin !== open) changeSettings({ violin });
    },
    /** For presses on the staff of the other one. */
    goToOther: () => changeSettings({ violin: open === 1 ? 2 : 1 }),
    isMuted: (violin: Violin) => muted.includes(violin),
    toggleMute: (violin: Violin) =>
      changeSettings({ muted: muted.includes(violin) ? muted.filter((v) => v !== violin) : [...muted, violin] }),
  };
}

export type Violins = ReturnType<typeof useViolins>;
