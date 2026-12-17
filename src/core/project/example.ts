import { readMusicXml } from '@/core/score/readMusicXml';
import { sheetSong } from './sheetSong';
import type { Project } from './types';

/** The song that a walkthrough is shown on. It is made here each time, and never kept in the browser. */
export const EXAMPLE_ID = 'example';

export const isExample = ({ id }: Pick<Project, 'id'>) => id === EXAMPLE_ID;

const TITLE = 'Ode to Joy';
const COMPOSER = 'L. van Beethoven';
const BPM = 100;

/** The violin, a measure to a line. Each note is its name and how many eighths it lasts. */
const TUNE = [
  'F#4:2 F#4:2 G4:2 A4:2',
  'A4:2 G4:2 F#4:2 E4:2',
  'D4:2 D4:2 E4:2 F#4:2',
  'F#4:3 E4:1 E4:4',
  'F#4:2 F#4:2 G4:2 A4:2',
  'A4:2 G4:2 F#4:2 E4:2',
  'D4:2 D4:2 E4:2 F#4:2',
  'E4:3 D4:1 D4:4',
  'E4:2 E4:2 F#4:2 D4:2',
  'E4:2 F#4:1 G4:1 F#4:2 D4:2',
  'E4:2 F#4:1 G4:1 F#4:2 E4:2',
  'D4:2 E4:2 A3:4',
  'F#4:2 F#4:2 G4:2 A4:2',
  'A4:2 G4:2 F#4:2 E4:2',
  'D4:2 D4:2 E4:2 F#4:2',
  'E4:3 D4:1 D4:4',
];

/** The backing: two chords to a measure, each for half of it. */
const CHORDS = ['DD', 'AA', 'DD', 'AA', 'DD', 'AA', 'DD', 'AD', 'AD', 'AD', 'AD', 'AA', 'DD', 'AA', 'DD', 'AD'];
const CHORD: Record<string, string[]> = { D: ['D3', 'F#3', 'A3'], A: ['A2', 'E3', 'C#4'] };

const KIND: Record<number, string> = {
  1: '<type>eighth</type>',
  2: '<type>quarter</type>',
  3: '<type>quarter</type><dot/>',
  4: '<type>half</type>',
};

function note(pitch: string, eighths: number, inChord = false) {
  const [, step, sharp, octave] = pitch.match(/^([A-G])(#?)(\d)$/)!;
  const alter = sharp ? '<alter>1</alter>' : '';
  return `<note>${inChord ? '<chord/>' : ''}<pitch><step>${step}</step>${alter}<octave>${octave}</octave></pitch><duration>${eighths}</duration><voice>1</voice>${KIND[eighths]}</note>`;
}

const attributes = (clef: string) =>
  `<attributes><divisions>2</divisions><key><fifths>2</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef>${clef}</clef></attributes>`;

const part = (id: string, clef: string, start: string, measures: string[]) =>
  `<part id="${id}">${measures
    .map((notes, i) => `<measure number="${i + 1}">${i === 0 ? attributes(clef) + start : ''}${notes}</measure>`)
    .join('')}</part>`;

function exampleXml() {
  const tempo = `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${BPM}</per-minute></metronome></direction-type><sound tempo="${BPM}"/></direction>`;
  const violin = TUNE.map((measure) =>
    measure
      .split(' ')
      .map((written) => {
        const [pitch, eighths] = written.split(':');
        return note(pitch!, Number(eighths));
      })
      .join(''),
  );
  const piano = CHORDS.map((measure) =>
    [...measure].map((name) => CHORD[name]!.map((pitch, i) => note(pitch, 4, i > 0)).join('')).join(''),
  );
  return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><work><work-title>${TITLE}</work-title></work><identification><creator type="composer">${COMPOSER}</creator></identification><part-list><score-part id="P1"><part-name>Violin</part-name></score-part><score-part id="P2"><part-name>Piano</part-name></score-part></part-list>${part('P1', '<sign>G</sign><line>2</line>', tempo, violin)}${part('P2', '<sign>F</sign><line>4</line>', '', piano)}</score-partwise>`;
}

/** A short song with a backing, as if it had been added from sheet music. */
export function exampleSong(): Project {
  const xml = new TextEncoder().encode(exampleXml()).buffer as ArrayBuffer;
  const song = sheetSong(readMusicXml(xml, 'ode-to-joy.musicxml'), { title: TITLE, fileName: 'ode-to-joy.musicxml' });
  return { ...song, id: EXAMPLE_ID };
}
