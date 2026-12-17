import { vi } from 'vitest';
import type { fakeAudio } from './fakeAudio';

const RATE = 44_100;
const PIECE = 2048;

/** A microphone for fakeAudio. `hear` gives it sound, and moves the clock along. */
export function fakeMicrophone(audio: ReturnType<typeof fakeAudio>, { problem }: { problem?: string } = {}) {
  let port: { onmessage?: (event: { data: { piece: Float32Array; at: number } }) => void } = {};
  const track = { stopped: false, onended: undefined as (() => void) | undefined };
  const ask = vi.fn(async (_wishes: unknown) => {
    if (problem) throw Object.assign(new Error(problem), { name: problem });
    const tracks = [
      Object.assign(track, {
        getSettings: () => ({}),
        stop: () => {
          track.stopped = true;
        },
      }),
    ];
    return { getTracks: () => tracks, getAudioTracks: () => tracks };
  });
  // What the copy can't read from the real navigator is given here, for code that asks which device this is.
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      mediaDevices: { value: { getUserMedia: ask } },
      userAgent: { value: navigator.userAgent },
      maxTouchPoints: { value: 0 },
    }),
  );
  vi.stubGlobal(
    'MediaStreamAudioSourceNode',
    class {
      connect() {}
    },
  );
  vi.stubGlobal(
    'AudioWorkletNode',
    class {
      port = {};
      constructor() {
        port = this.port;
      }
    },
  );
  return {
    ask,
    track,
    /** Pieces that the microphone hears from now on. */
    hear: (sound: Float32Array) => {
      for (let at = 0; at + PIECE <= sound.length; at += PIECE) {
        port.onmessage?.({ data: { piece: sound.slice(at, at + PIECE), at: audio.now } });
        audio.now += PIECE / RATE;
      }
    },
  };
}

/** Notes of one length, one after another, as a plain sound. A pitch of 0 is silence. */
export function tones(pitches: number[], seconds: number) {
  const each = Math.round(seconds * RATE);
  return Float32Array.from({ length: each * pitches.length }, (_, i) => {
    const pitch = pitches[Math.floor(i / each)];
    const t = (i % each) / RATE;
    const fade = Math.min(1, t / 0.02, (seconds - t) / 0.06);
    return pitch ? 0.2 * Math.max(0, fade) * Math.sin(2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12) * t) : 0;
  });
}
