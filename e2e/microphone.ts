import type { Page } from '@playwright/test';

/**
 * Replaces the microphone with one that sings these notes, one on each beat after the measure that is counted. It
 * listens for the clicks to know when, as a person would. A pitch of 0 is silence.
 */
export async function singInto(page: Page, pitches: number[], beat = 60 / 84) {
  await page.addInitScript(
    ([pitches, beat]) => {
      let context: AudioContext;
      let microphone: MediaStreamAudioDestinationNode;
      const sing = (from: number) => {
        pitches.forEach((pitch, i) => {
          if (!pitch) return;
          const voice = new OscillatorNode(context, { type: 'triangle', frequency: 440 * 2 ** ((pitch - 69) / 12) });
          const level = new GainNode(context, { gain: 0 });
          const [start, end] = [from + i * beat, from + (i + 1) * beat - 0.06];
          level.gain.setValueAtTime(0, start);
          level.gain.linearRampToValueAtTime(0.3, start + 0.02);
          level.gain.setValueAtTime(0.3, end - 0.03);
          level.gain.linearRampToValueAtTime(0, end);
          voice.connect(level).connect(microphone);
          voice.start(start);
          voice.stop(end);
        });
      };
      const { start } = AudioBufferSourceNode.prototype;
      AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) {
        if (this.loop && microphone) sing(context.currentTime + when - this.context.currentTime + this.loopEnd);
        start.call(this, when, ...rest);
      };
      // This singer hears the clicks the moment they are played, whatever headphones the computer has.
      Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => 0 });
      MediaDevices.prototype.getUserMedia = async () => {
        context = new AudioContext();
        await context.resume();
        microphone = new MediaStreamAudioDestinationNode(context, { channelCount: 1 });
        return microphone.stream;
      };
    },
    [pitches, beat] as const,
  );
}

/** A microphone that the browser doesn't give, with the name of the error it has then. */
export const refuseMicrophone = (page: Page, name: string) =>
  page.addInitScript((name) => {
    MediaDevices.prototype.getUserMedia = async () => {
      throw new DOMException('', name);
    };
  }, name);
