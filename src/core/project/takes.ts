import { canCompress, compress, decodeSound, isCompressed } from '@/core/audio/opus';
import { atRate } from '@/core/audio/recorder';
import { SAMPLE_RATE } from '@/core/audio/types';
import { rateOf } from '@/core/audio/wav';
import type { Take } from '@/core/recording/take';
import { measureAt } from '@/core/score/bars';
import { TICKS_PER_QUARTER } from '@/core/score/ticks';
import type { Score } from '@/core/score/types';
import { outdated } from './copy';
import { recordPage, takesIn } from './history';
import { withOwnTime } from './newSong';
import type { Project } from './types';

/** The measures a recording is in. */
function measuresOf(score: Score, { start, bpm, notes }: Take) {
  const end = start + ((notes.at(-1)?.end ?? 0) * bpm * TICKS_PER_QUARTER) / 60;
  return { first: measureAt(score, start), last: measureAt(score, Math.max(start, end - 1)) };
}

/** Only the recordings that some version of the score still has, and their sounds. */
export function withOwnTakes(song: Project): Project {
  if (!song.takes) return song;
  const used = new Set(Object.values(song.edits ?? {}).flatMap((history) => [...takesIn(history)]));
  const takes = song.takes.filter((take) => used.has(take.id));
  if (takes.length === song.takes.length) return song;
  const voices = Object.fromEntries(Object.entries(song.voices ?? {}).filter(([id]) => used.has(id)));
  return { ...song, takes, voices };
}

/** Writes a recording into a song. Those whose measures it fills are no longer part of the score. */
export function withTake(song: Project, score: Score, take: Take, sound?: ArrayBuffer): Project {
  const { difficulty } = song.settings;
  const history = song.edits?.[difficulty];
  const { first, last } = measuresOf(score, take);
  const others = (history?.present?.takes ?? []).filter((id) => {
    const other = song.takes?.find((t) => t.id === id);
    if (!other || id === take.id) return false;
    const at = measuresOf(score, other);
    return at.first < first || at.last > last;
  });
  const next = recordPage(history, score, { takes: [...others, take.id], sameStep: !sound });
  return outdated(
    withOwnTakes(
      withOwnTime({
        ...song,
        edits: { ...song.edits, [difficulty]: next },
        takes: [...(song.takes ?? []).filter((t) => t.id !== take.id), take],
        ...(sound && { voices: { ...song.voices, [take.id]: sound } }),
      }),
    ),
  );
}

/** Keeps the notes of a recording, and nothing else of it. */
export function withoutVoice(song: Project, id: string): Project {
  const { [id]: _, ...voices } = song.voices ?? {};
  return { ...song, takes: song.takes?.filter((take) => take.id !== id), voices };
}

/**
 * The sound of a recording, at the rate that songs have. A microphone has a rate of its own, which WAV keeps, so that
 * nothing has to be worked out before the sound is safe.
 */
export async function readVoice(file: ArrayBuffer): Promise<Float32Array> {
  const bytes = new Uint8Array(file);
  const { left } = await decodeSound(bytes);
  return isCompressed(file) ? left : atRate(left, rateOf(bytes), SAMPLE_RATE);
}

let able: Promise<boolean> | undefined;

/** A smaller file of the same sound, if this browser can make one. */
export async function compressVoice(sound: ArrayBuffer): Promise<ArrayBuffer | undefined> {
  able ??= canCompress();
  if (!(await able)) return undefined;
  const voice = await readVoice(sound);
  const file = await compress({ left: voice, right: voice }, new AbortController().signal);
  return file && file.byteLength < sound.byteLength ? file : undefined;
}
