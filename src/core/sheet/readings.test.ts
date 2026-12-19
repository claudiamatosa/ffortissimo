import { expect, test } from 'vitest';
import { findMovements, type MovementClues } from '@/core/score/findMovements';
import { headingsFromLayout } from './headingsFromLayout';
import eccles from './readings/eccles-sonata.json';
import ecclesScan from './readings/eccles-sonata-scan.json';
import handel from './readings/handel-hwv361.json';
import handelScan from './readings/handel-hwv361-scan.json';
import mozart from './readings/mozart-k379.json';
import mozartScan from './readings/mozart-k379-scan.json';
import riedingPart from './readings/rieding-op35-imslp-part.json';
import riedingScore from './readings/rieding-op35-score.json';
import { type Word, wordsOnPages } from './recognise';
import { titleFromLayout } from './titleFromLayout';
import type { PageLayout, Strip } from './types';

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

/**
 * What homr-web and Tesseract read in pictures of the same pages, drawn from the PDFs without their words: the clues
 * of the picture's music, the lines of each page, its strips without their pixels, and the words recognised in each.
 */
interface ScanReading {
  clues: MovementClues;
  layout: (Omit<PageLayout, 'strips'> & { strips: Omit<Strip, 'data'>[] })[];
  words: Word[][];
}

test.each([
  ['Eccles, Sonata in G minor', ecclesScan, 'Sonata', 'Henri Eccles', ['Grave', 'Courante', 'Adagio', 'Vivace']],
  [
    'Handel, Sonata HWV 361',
    handelScan,
    'Sonata for Violin and Piano HWV 361',
    // The English data has no "ä": "Händel" is read as "Hindel", without confidence, and left out.
    'Georg Friedrich',
    ['Andante', 'Allegro', 'Adagio', 'Allegro'],
  ],
  [
    'Mozart, Sonata K 379',
    mozartScan,
    'Sonate for Violin and Piano K 379',
    'Wolfgang Amadeus Mozart',
    ['Adagio', 'Allegro', 'Tema. Andantino cantabile.'],
  ],
])('reads pictures of %s as printed', async (_, reading, title, composer, movements) => {
  const { clues, layout, words } = reading as unknown as ScanReading;
  const pictures = layout.map((page) => ({
    ...page,
    strips: page.strips.map((strip) => ({ ...strip, data: new Uint8ClampedArray(0) })),
  }));
  const pages = await wordsOnPages(pictures, async () => words, new AbortController().signal);
  expect(titleFromLayout(pages)).toEqual({ title, composer });
  const found = findMovements(headingsFromLayout(pages, { ...clues, title }));
  expect(found.map((movement) => movement.title)).toEqual(movements);
});
