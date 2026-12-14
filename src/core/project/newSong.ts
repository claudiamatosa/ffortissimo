import { MAX_SECONDS } from '@/core/audio/decode';
import { totalLength } from '@/core/score/bars';
import { TICKS_PER_QUARTER } from '@/core/score/ticks';
import type { Score } from '@/core/score/types';
import { applyHistory } from './history';
import { evenGrid, RING } from './sheetSong';
import type { Project } from './types';

/** Four empty measures. */
export const EMPTY_SCORE: Score = {
  notes: [],
  key: { tonic: 0, minor: false, fifths: 0, scale: [0, 2, 4, 5, 7, 9, 11] },
  meters: [{ measure: 0, beats: 4, beatType: 4 }],
  bpm: 84,
  measures: 4,
};

/** A song to write here, from an empty page. */
export const newSong = (title: string): Project =>
  withOwnTime({
    id: crypto.randomUUID(),
    title,
    fileName: '',
    duration: 0,
    melody: [],
    grid: evenGrid(EMPTY_SCORE),
    sheet: EMPTY_SCORE,
    written: true,
    settings: { difficulty: 'Beginner', accompaniment: 'metronome', position: 0, followScore: true },
  });

/** Beats and duration follow from what is written, where measures and the tempo can change. */
export function withOwnTime(song: Project): Project {
  if (!song.written || !song.sheet) return song;
  const grid = evenGrid(applyHistory(song.sheet, song.edits?.[song.settings.difficulty]));
  return { ...song, grid, duration: grid.beats.at(-1)! + RING };
}

/** Nothing was written yet, so there is nothing to keep. */
export const isBlank = ({ written, edits }: Pick<Project, 'written' | 'edits'>) => Boolean(written && !edits);

/** Whether a score is short enough to be saved as a song. */
export const isShortEnough = (score: Pick<Score, 'meters' | 'measures' | 'bpm'>) =>
  (totalLength(score) / TICKS_PER_QUARTER) * (60 / score.bpm) <= MAX_SECONDS - RING;
