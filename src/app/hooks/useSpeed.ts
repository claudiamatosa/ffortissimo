import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { speedFor, TEMPOS, tempoName, tempoRange } from '@/core/score/tempo';
import { useT } from '@/i18n/useT';

/** The speed of the open song, in beats a minute, and the tempo names within reach. */
export function useSpeed() {
  const t = useT();
  const { changeSettings } = useProjectStore();
  const { project, score } = useOpenProject();
  const { speed = 1 } = project.settings;
  const { own, least, most } = tempoRange(score.bpm);
  const bpm = speed === 1 ? own : Math.round(score.bpm * speed);
  const change = (value: number) => {
    if (value >= least && value <= most) changeSettings({ speed: speedFor(value, score.bpm) });
  };
  const presets = TEMPOS.filter((tempo) => tempo.bpm >= least && tempo.bpm <= most && tempo.bpm !== own);
  const options = [
    { value: 'original', label: t('speed.original'), detail: String(own), bpm: own },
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
    chosen: speed === 1 ? 'original' : (presets.find((tempo) => tempo.bpm === bpm)?.name ?? ''),
    change,
    choose: (value: string) => change(options.find((option) => option.value === value)!.bpm),
  };
}
