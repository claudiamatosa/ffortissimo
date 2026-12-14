import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { setTempo } from '@/core/score/edit';
import { speedFor, TEMPOS, tempoName, tempoRange } from '@/core/score/tempo';
import { useT } from '@/i18n/useT';

/** The slowest and fastest tempo that can be given to a song, in beats a minute. */
const TEMPO = { least: 40, most: 200 };

/**
 * The speed of the open song, in beats a minute, and the tempo names within reach. While composing, it is the tempo of
 * the song itself, for practice and on paper, so there is no original to go back to.
 */
export function useSpeed({ composing = false } = {}) {
  const t = useT();
  const { changeScore, changeSettings } = useProjectStore();
  const { project, score } = useOpenProject();
  const { speed = 1 } = project.settings;
  const range = tempoRange(score.bpm);
  const { own } = range;
  const { least, most } = composing ? TEMPO : range;
  const bpm = speed === 1 ? own : Math.round(score.bpm * speed);
  const change = (value: number) => {
    if (value < least || value > most) return;
    if (!composing) return changeSettings({ speed: speedFor(value, score.bpm) });
    changeScore(setTempo(score, value));
    if (speed !== 1) changeSettings({ speed: 1 });
  };
  const presets = TEMPOS.filter((tempo) => tempo.bpm >= least && tempo.bpm <= most && (composing || tempo.bpm !== own));
  const options = [
    ...(composing ? [] : [{ value: 'original', label: t('speed.original'), detail: String(own), bpm: own }]),
    ...presets.map((tempo) => ({
      value: tempo.name as string,
      label: t(`tempo.${tempo.name}`),
      detail: String(tempo.bpm),
      bpm: tempo.bpm,
    })),
  ].sort((a, b) => a.bpm - b.bpm);
  return {
    bpm,
    name: t(`tempo.${tempoName(bpm)}`),
    least,
    most,
    options,
    chosen: speed === 1 && !composing ? 'original' : (presets.find((tempo) => tempo.bpm === bpm)?.name ?? ''),
    change,
    choose: (value: string) => change(options.find((option) => option.value === value)!.bpm),
  };
}
