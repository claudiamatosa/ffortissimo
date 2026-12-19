import { expect, test } from 'vitest';
import { findMovements, type MovementClues } from '@/core/score/findMovements';
import { headingsFromLayout } from './headingsFromLayout';
import eccles from './readings/eccles-sonata.json';
import handel from './readings/handel-hwv361.json';
import mozart from './readings/mozart-k379.json';
import riedingPart from './readings/rieding-op35-imslp-part.json';
import riedingScore from './readings/rieding-op35-score.json';
import { titleFromLayout } from './titleFromLayout';
import type { PageLayout } from './types';

/**
 * What the app read from the test PDFs in .tmp/sheet-music: the clues from the music, and the words and lines of each
 * page, without the symbols of the music font. Each is checked against what the PDF prints.
 */
interface Reading {
  clues: MovementClues;
  layout: PageLayout[];
}

test.each([
  ['Eccles, Sonata in G minor', eccles, 'Sonata', 'Henri Eccles', ['Grave', 'Courante', 'Adagio', 'Vivace']],
  [
    'Handel, Sonata HWV 361',
    handel,
    'Sonata for Violin and Piano HWV 361',
    'Georg Friedrich Händel',
    ['Andante', 'Allegro', 'Adagio', 'Allegro'],
  ],
  [
    'Mozart, Sonata K 379',
    mozart,
    'Sonate for Violin and Piano K 379',
    'Wolfgang Amadeus Mozart',
    ['Adagio', 'Allegro', 'Tema. Andantino cantabile.'],
  ],
  [
    'Rieding, Concerto op. 35, score',
    riedingScore,
    'Concert in H moll',
    'Oskar Rieding',
    ['Allegro moderato', 'Andante', 'Allegro moderato.'],
  ],
  [
    'Rieding, Concerto op. 35, IMSLP part',
    riedingPart,
    'Concerto in B Minor',
    'Otto Rieding',
    ['I. Allegro moderato', 'II. Andante', 'III. Allegro moderato'],
  ],
])('reads %s as printed', (_, reading, title, composer, movements) => {
  const { clues, layout } = reading as unknown as Reading;
  expect(titleFromLayout(layout)).toEqual({ title, composer });
  const found = findMovements(headingsFromLayout(layout, { ...clues, title }));
  expect(found.map((movement) => movement.title)).toEqual(movements);
});
