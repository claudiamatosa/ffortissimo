import { useEffect, useMemo, useState } from 'react';
import { arrangeSide } from '@/core/audio/arrange';
import { lazyTrack, type Track } from '@/core/audio/player';
import { SAMPLE_RATE } from '@/core/audio/types';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { readVoice } from '@/core/project/takes';
import type { VoicePiece } from '@/core/recording/pieces';
import { linesOf, mixVoice, tracePitch, type VoicePoint } from '@/core/recording/voice';

const NONE: VoicePiece[] = [];

interface Heard {
  sound: Float32Array;
  /** The pitch takes longer to work out, and comes later. */
  trace?: Float32Array;
}

export interface Voice {
  /** Something in this version of the score was recorded, and the sound is kept. */
  isThere: boolean;
  /** To play with the violin. Only worked out once it is heard. */
  track?: Track;
  /** To draw over the music. */
  lines: VoicePoint[][];
}

/** What was recorded in the open song, as one sound and as lines over the music. Only Compose wants it. */
export function useVoice(isWanted: boolean): Voice {
  const { readVoices } = useProjectStore();
  const { project, score, performance, ...open } = useOpenProject();
  const pieces = isWanted ? open.pieces : NONE;
  const takes = project.takes ?? [];
  const [heard, setHeard] = useState<Record<string, Heard>>({});
  const names = [...new Set(pieces.map((piece) => piece.take))].filter((id) => takes.some((take) => take.id === id));
  const missing = names.filter((id) => !heard[id]).join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: only for recordings that were not read yet.
  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    const { signal } = controller;
    const read = async () => {
      const files = await readVoices();
      for (const id of missing.split(',')) {
        signal.throwIfAborted();
        if (!files[id]) continue;
        const sound = await readVoice(files[id]);
        const trace = await tracePitch(sound, signal);
        setHeard((before) => ({ ...before, [id]: { sound, trace } }));
      }
    };
    read().catch((error) => {
      if (!signal.aborted) console.warn('A recording could not be read', error);
    });
    return () => controller.abort();
  }, [missing]);

  const { cuts, duration } = performance;
  const { bpm } = score;
  const ready = names.filter((id) => heard[id]).join();
  const cutKey = JSON.stringify(cuts);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new track stops what is playing, so only for a new sound.
  const track = useMemo(() => {
    if (!ready) return undefined;
    return lazyTrack(SAMPLE_RATE, () => {
      const sounds = Object.fromEntries(Object.entries(heard).map(([id, { sound }]) => [id, sound]));
      const mixed = mixVoice(pieces, takes, sounds, bpm, project.duration);
      return [cuts.length > 1 ? arrangeSide(mixed, cuts, duration) : mixed];
    });
  }, [ready, pieces, bpm, project.duration, duration, cutKey]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: what was heard only grows by what is ready.
  const lines = useMemo(
    () =>
      pieces.flatMap((piece) => {
        const take = takes.find((t) => t.id === piece.take);
        const trace = heard[piece.take]?.trace;
        return take && trace ? linesOf(piece, take, trace) : [];
      }),
    [ready, pieces, project.takes],
  );
  return { isThere: names.length > 0, track, lines };
}
