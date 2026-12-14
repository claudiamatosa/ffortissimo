import type { ScoreEditor } from '@/app/components/editor/useScoreEditor';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { removeSecondViolin } from '@/core/project/second';
import type { Violin } from '@/core/score/types';
import { addSecond, openViolin } from '@/core/score/violins';
import { MIDDLE_LINE } from '@/core/score/write';
import { useT } from '@/i18n/useT';

/** To write at once, after a button that isn't part of the music. */
const goToScore = () => document.querySelector<HTMLElement>('[data-score-keys]')?.focus({ preventScroll: true });

/** Which violins a song that is written here has, which one is open, and which are heard. */
export function useViolins(editor: ScoreEditor) {
  const t = useT();
  const { changeScore, changeSettings, changeKept } = useProjectStore();
  const { project, score } = useOpenProject();
  const { muted = [] } = project.settings;
  const open = openViolin(score);

  return {
    open,
    areTwo: Boolean(score.other),
    nameOf: (violin: Violin) => t('violins.name', { violin }),
    isMuted: (violin: Violin) => muted.includes(violin),
    choose: (violin: Violin) => {
      if (violin !== open) changeSettings({ violin });
      if (editor.draft) goToScore();
    },
    /** For presses on the staff of the other one, where what was pressed is chosen too. */
    goToOther: () => changeSettings({ violin: open === 1 ? 2 : 1 }),
    toggleMute: (violin: Violin) =>
      changeSettings({ muted: muted.includes(violin) ? muted.filter((v) => v !== violin) : [...muted, violin] }),
    /** An empty staff under the first one, ready for the first note. */
    add: () => {
      changeScore(addSecond(score));
      changeSettings({ violin: 2, muted: [] });
      editor.startAdding('note', 0, MIDDLE_LINE);
      editor.say(t('violins.added'));
      goToScore();
    },
    remove: () => {
      changeKept(removeSecondViolin);
      editor.stopAdding();
      editor.select(undefined);
      editor.say(t('violins.removed'));
      goToScore();
    },
  };
}

export type Violins = ReturnType<typeof useViolins>;
