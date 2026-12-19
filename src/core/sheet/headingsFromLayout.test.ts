import { expect, test } from 'vitest';
import type { MovementClues } from '@/core/score/findMovements';
import { findMovements } from '@/core/score/findMovements';
import { headingsFromLayout } from './headingsFromLayout';
import type { LineLayout, PageLayout, TextItem } from './types';

const STAFF = 0.04;
/** Lines of music down a page, the first at `from`, each with four measures, `gap` apart. */
const lines = (first: number, count: number, from = 0.15, gap = 0.1): LineLayout[] =>
  Array.from({ length: count }, (_, i) => ({
    measure: first + i * 4,
    top: from + i * gap,
    bottom: from + i * gap + STAFF,
    left: 0.1,
    right: 0.9,
  }));
const words = (text: string, left: number, top: number, height = 0.012): TextItem => ({
  text,
  left,
  top,
  width: text.length * height * 0.5,
  height,
});
/** Dynamics and fingers on the page, which make the usual size of its words. */
const small = Array.from({ length: 12 }, (_, i) => words(i % 2 ? 'mf' : '3', 0.3, 0.2 + i * 0.05, 0.01));
const empty = (measures: number): MovementClues => ({
  measures,
  lineStarts: [],
  endings: {},
  keyChanges: [],
  timeChanges: [],
  tempoChanges: [],
  numberRestarts: [],
});

test('reads Bach’s concerto from Mutopia: numbered headings, centred, and the title above the first', () => {
  const pages: PageLayout[] = [
    {
      file: 1,
      page: 1,
      lines: lines(0, 8, 0.2),
      text: [
        words('Violin Solo', 0.45, 0.03, 0.014),
        words('Violin Concerto Nº 1 in A minor', 0.3, 0.05, 0.02),
        words('— I —', 0.47, 0.08, 0.016),
        words('Allegro', 0.14, 0.13, 0.014),
        words('Johann Sebastian Bach', 0.7, 0.11, 0.013),
        words('BWV 1041', 0.8, 0.13, 0.013),
        ...small,
      ],
    },
    {
      file: 1,
      page: 2,
      lines: [...lines(32, 3, 0.1), ...lines(44, 4, 0.5)],
      text: [words('— II —', 0.47, 0.42, 0.016), words('Andante', 0.14, 0.46, 0.014), ...small],
    },
  ];
  const clues = headingsFromLayout(pages, { ...empty(60), title: 'Violin Concerto Nº 1 in A minor' });
  expect(clues.lineStarts.find((line) => line.measure === 0)?.heading).toBe('I. Allegro');
  const second = clues.lineStarts.find((line) => line.measure === 44)!;
  expect(second.heading).toBe('II. Andante');
  expect(second.headingSize).toBeGreaterThan(1.2);
  expect(second.gapAbove).toBeGreaterThan(1);
  expect(findMovements({ ...clues, endings: { 43: 'final' } }).map(({ title }) => title)).toEqual([
    'I. Allegro',
    'II. Andante',
  ]);
});

test('leaves out a tempo word over the middle of a line, which isn’t a movement', () => {
  const pages: PageLayout[] = [
    { file: 1, page: 1, lines: lines(0, 6), text: [words('Adagio', 0.7, 0.53, 0.016), ...small] },
  ];
  const clues = headingsFromLayout(pages, empty(24));
  expect(clues.lineStarts.every((line) => !line.heading)).toBe(true);
});

test('keeps what the MusicXML said about a line, and adds lines it didn’t mark', () => {
  const clues = headingsFromLayout([{ file: 1, page: 1, lines: lines(0, 2), text: [] }], {
    ...empty(8),
    lineStarts: [{ measure: 0, heading: 'Allegro', headingSize: 1.4 }],
  });
  expect(clues.lineStarts).toEqual([{ measure: 0, heading: 'Allegro', headingSize: 1.4 }, { measure: 4 }]);
});

test('measures headings against the words of the page, not the symbols of the notes', () => {
  // Music fonts come through PDF.js as larger "text", most of it control characters, as in Eccles’s sonata.
  const notes = Array.from({ length: 40 }, (_, i) => words('\u0000', 0.2 + (i % 10) * 0.07, 0.2 + i * 0.012, 0.0237));
  const pages: PageLayout[] = [
    {
      file: 1,
      page: 1,
      lines: lines(0, 6),
      text: [words('Allegro moderato', 0.1, 0.52, 0.016), ...small, ...notes],
    },
  ];
  const line = headingsFromLayout(pages, empty(24)).lineStarts.find(({ measure }) => measure === 16)!;
  expect(line.heading).toBe('Allegro moderato');
  expect(line.headingSize).toBeGreaterThan(1.2);
});
