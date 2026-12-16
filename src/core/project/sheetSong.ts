import { EngineError } from '@/core/engine/types';
import { firstBeatsPerBar, totalLength } from '@/core/score/bars';
import type { SheetMusic } from '@/core/score/readMusicXml';
import { TICKS_PER_QUARTER } from '@/core/score/ticks';
import type { BeatGrid, Score } from '@/core/score/types';
import { RING } from './longest';
import { isPianoShortEnough, pianoBacking } from './piano';
import { readSheet } from './readDetails';
import type { Project } from './types';

/** Beats at a steady tempo, one more than the score needs so its last bar line has a time. */
export function evenGrid(score: Score): BeatGrid {
  const quarters = totalLength(score) / TICKS_PER_QUARTER;
  return {
    beats: Array.from({ length: Math.ceil(quarters) + 1 }, (_, i) => (i * 60) / score.bpm),
    // Saved songs have a whole number of beats to a bar, 1 to 16. The clicks come from the time signatures.
    beatsPerBar: Math.max(1, Math.min(16, Math.round(firstBeatsPerBar(score)))),
    bpm: score.bpm,
  };
}

/** A song from sheet music: the violin part as written, and the piano part as its backing. */
export function sheetSong(music: SheetMusic, source: { title: string; fileName: string }): Project {
  // What the app opens now it must open again once saved, so it passes the same checks as a saved song.
  try {
    readSheet(JSON.parse(JSON.stringify(music.score)));
  } catch (error) {
    throw new EngineError('unreadable', String(error));
  }
  const grid = evenGrid(music.score);
  const duration = grid.beats.at(-1)! + RING;
  // The backing takes as long to work out as its notes sound, so a file cannot ask for hours of it.
  if (!isPianoShortEnough(music.piano, grid)) throw new EngineError('too-long');
  const piano = pianoBacking(music.piano, grid, duration);
  return {
    id: crypto.randomUUID(),
    title: music.title ?? source.title,
    fileName: source.fileName,
    ...(music.composer && { composer: music.composer }),
    duration,
    melody: [],
    grid,
    sheet: music.score,
    ...(piano && { piano: music.piano, backing: piano }),
    // The piano is played from the score, so it follows repeats, endings and holds from the start.
    settings: {
      difficulty: 'Beginner',
      accompaniment: piano ? 'backing-metronome' : 'metronome',
      position: 0,
      followScore: true,
    },
  };
}
