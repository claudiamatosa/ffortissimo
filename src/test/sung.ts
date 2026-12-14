/** Made-up singing and playing, to test what is heard in a recording. */

export const SUNG_RATE = 44_100;

export interface Tune {
  name: string;
  beatsPerBar: number;
  bpm: number;
  /** A pitch of 0 is a rest. Lengths are in quarter notes. */
  notes: [midi: number, length: number][];
}

export const TUNES: Tune[] = [
  {
    name: 'Ode to Joy',
    beatsPerBar: 4,
    bpm: 96,
    notes: [66, 66, 67, 69, 69, 67, 66, 64, 62, 62, 64, 66]
      .map((midi): [number, number] => [midi, 1])
      .concat([
        [66, 1.5],
        [64, 0.5],
        [64, 2],
      ]),
  },
  {
    name: 'Twinkle',
    beatsPerBar: 4,
    bpm: 84,
    notes: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60].map((midi, i) => [midi, i % 7 === 6 ? 2 : 1]),
  },
  {
    name: 'Amazing Grace',
    beatsPerBar: 3,
    bpm: 84,
    notes: [
      [0, 2],
      [62, 1],
      [67, 2],
      [71, 0.5],
      [67, 0.5],
      [71, 2],
      [69, 1],
      [67, 2],
      [64, 1],
      [62, 2],
      [62, 1],
      [67, 2],
      [71, 0.5],
      [67, 0.5],
      [71, 2],
      [69, 1],
      [74, 3],
    ],
  },
  {
    name: 'Eighths',
    beatsPerBar: 4,
    bpm: 100,
    notes: [
      [67, 0.5],
      [69, 0.5],
      [71, 0.5],
      [72, 0.5],
      [74, 1],
      [71, 1],
      [72, 0.5],
      [71, 0.5],
      [69, 0.5],
      [67, 0.5],
      [69, 2],
      [67, 0.5],
      [69, 0.5],
      [71, 0.5],
      [67, 0.5],
      [72, 1],
      [69, 1],
      [67, 4],
    ],
  },
];

export type Voice = 'woman' | 'man' | 'hum' | 'violin';

/** How well it is sung. Times are in seconds, pitches in half steps. */
export interface Singing {
  late: number;
  uneven: number;
  outOfTune: number;
  noise: number;
  /** How far below a note it begins. */
  scoop: number;
  vibrato: number;
  /** Clicks that reach the microphone from a speaker. */
  clicks?: number;
}
export const CAREFUL: Singing = { late: 0.03, uneven: 0.015, outOfTune: 0.1, noise: 0.002, scoop: 0.5, vibrato: 0.25 };
export const CARELESS: Singing = { late: 0.07, uneven: 0.035, outOfTune: 0.3, noise: 0.006, scoop: 1.5, vibrato: 0.4 };

/** Always the same numbers for the same seed, so a test never passes by luck. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
}

/** The parts of a voice that are strongest, in hertz. */
const FORMANTS: Partial<Record<Voice, [at: number, level: number][]>> = {
  woman: [
    [800, 1],
    [1200, 0.6],
    [2900, 0.35],
  ],
  man: [
    [650, 1],
    [1080, 0.6],
    [2650, 0.3],
  ],
};

function harmonic(voice: Voice, number: number, frequency: number) {
  if (voice === 'hum') return [1, 0.35, 0.12, 0.05][number - 1] ?? 0;
  const formants = FORMANTS[voice];
  if (!formants) return 1 / number;
  const strength = formants.reduce(
    (sum, [at, level]) => sum + level * Math.exp(-(((frequency - at) / 180) ** 2)),
    0.08,
  );
  return strength / Math.sqrt(number);
}

/** A tune from its first beat, sung an octave lower by a man. */
export function sing(tune: Tune, voice: Voice, how: Singing, seed = 7): Float32Array {
  const random = numbers(seed);
  const about = (spread: number) => (random() + random() + random() + random() - 2) * spread;
  const beat = 60 / tune.bpm;
  const seconds = tune.notes.reduce((sum, [, length]) => sum + length, 0) * beat + 1.2;
  const sound = new Float32Array(Math.ceil(seconds * SUNG_RATE));
  const isJoined = voice === 'violin' || voice === 'hum';
  let at = 0;
  let phase = 0;
  let before = 0;
  tune.notes.forEach(([midi, length], i) => {
    const from = Math.max(0, at * beat + how.late + about(how.uneven));
    at += length;
    if (!midi) {
      before = 0;
      return;
    }
    const next = tune.notes[i + 1]?.[0];
    // The same note again needs a little silence before it.
    const breath = next && next !== midi ? (isJoined ? 0 : random() < 0.5 ? 0.05 : 0) : 0.08;
    const to = at * beat + how.late + about(how.uneven / 2) - breath;
    const pitch = midi + about(how.outOfTune) - (voice === 'man' ? 12 : 0);
    const start = before || pitch - how.scoop * (voice === 'violin' ? 0.2 : random());
    const hisses = !isJoined && random() < 0.6;
    const base = 440 * 2 ** ((pitch - 69) / 12);
    const most = Math.floor(Math.min(voice === 'hum' ? 4 : 16, 9000 / base));
    const levels = Array.from({ length: most }, (_, h) => harmonic(voice, h + 1, (h + 1) * base));
    for (let n = Math.floor(from * SUNG_RATE); n < Math.min(sound.length, to * SUNG_RATE); n++) {
      const t = n / SUNG_RATE - from;
      const shake = how.vibrato * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, Math.max(0, t - 0.15) * 4);
      const frequency = 440 * 2 ** ((pitch + (start - pitch) * Math.exp(-t / 0.035) + shake - 69) / 12);
      phase += (2 * Math.PI * frequency) / SUNG_RATE;
      let value = 0;
      for (let h = 0; h < most; h++) value += levels[h] * Math.sin((h + 1) * phase);
      const fade = Math.min(1, t / 0.04) * Math.min(1, (to - n / SUNG_RATE) / 0.04);
      sound[n] += 0.12 * value * fade + (hisses && t < 0.03 ? 0.05 * (random() * 2 - 1) : 0);
    }
    before = pitch;
  });
  for (let n = 0; n < sound.length; n++) sound[n] += how.noise * (random() * 2 - 1);
  for (let click = 0; how.clicks && click * beat < seconds; click++)
    for (let n = 0; n < SUNG_RATE * 0.03; n++) {
      const i = Math.floor((click * beat + 0.02) * SUNG_RATE) + n;
      if (i < sound.length)
        sound[i] += how.clicks * Math.sin((2 * Math.PI * 1175 * n) / SUNG_RATE) * Math.exp(-n / SUNG_RATE / 0.008);
    }
  return sound;
}
