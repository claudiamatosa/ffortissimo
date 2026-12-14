import { afterEach, expect, test, vi } from 'vitest';
import { NoteSound } from './noteSound';

const source = () => ({ connect: vi.fn((next) => next), start: vi.fn(), stop: vi.fn(), buffer: undefined });
afterEach(() => vi.unstubAllGlobals());

test('plays one note, ending the one before, and lets go of the sound', () => {
  const sources = [source(), source()];
  const gain = { gain: { value: 1 }, connect: vi.fn() };
  const context = {
    resume: vi.fn(),
    close: vi.fn(),
    destination: {},
    createBuffer: vi.fn(() => ({ copyToChannel: vi.fn() })),
    createGain: () => gain,
    createBufferSource: vi.fn().mockReturnValueOnce(sources[0]).mockReturnValueOnce(sources[1]),
  };
  const made = vi.fn();
  vi.stubGlobal(
    'AudioContext',
    class {
      constructor() {
        made();
        Object.assign(this, context);
      }
    },
  );
  const sound = new NoteSound();
  expect(made).not.toHaveBeenCalled();
  sound.play(69, 0.5);
  expect(gain.gain.value).toBe(0.5);
  expect(sources[0].start).toHaveBeenCalledOnce();
  sound.play(71, 0.5);
  expect(sources[0].stop).toHaveBeenCalledOnce();
  expect(made).toHaveBeenCalledOnce();
  sound.close();
  expect(context.close).toHaveBeenCalledOnce();
});
