import { expect, test } from 'vitest';
import { savedSongs } from '@/test/songs';
import { ALL, arrangeSongs, type View } from './arrangeSongs';

const titles = (view: Partial<View>) => arrangeSongs(savedSongs(), { ...ALL, ...view }).map(({ title }) => title);

test('starts with the song that was open last', () => {
  expect(titles({})).toEqual(['Ode to Joy', 'Northbound', 'Amazing Grace', 'The Water Is Wide']);
  expect(titles({ sort: { by: 'opened', down: false } })[0]).toBe('The Water Is Wide');
});

test('finds by any part of the name or the composer, with or without accents', () => {
  expect(titles({ find: ' joy' })).toEqual(['Ode to Joy']);
  expect(titles({ find: 'beethoven' })).toEqual(['Ode to Joy', 'Amazing Grace']);
  expect(titles({ find: 'Ödé' })).toEqual(['Ode to Joy']);
  expect(titles({ find: 'zzz' })).toEqual([]);
});

test('keeps only where the songs came from', () => {
  expect(titles({ from: ['recording'] })).toEqual(['Northbound']);
  expect(titles({ from: ['recording', 'sheet'] })).toHaveLength(4);
});

test.each([
  ['title', ['Amazing Grace', 'Northbound', 'Ode to Joy', 'The Water Is Wide']],
  ['speed', ['Amazing Grace', 'Northbound', 'Ode to Joy', 'The Water Is Wide']],
  ['length', ['Ode to Joy', 'The Water Is Wide', 'Amazing Grace', 'Northbound']],
  // Songs without a composer come last either way.
  ['composer', ['Ode to Joy', 'Amazing Grace', 'Northbound', 'The Water Is Wide']],
] as const)('sorts by %s', (by, order) => {
  expect(titles({ sort: { by, down: false } })).toEqual(order);
});

test('keeps songs without a composer last when the order is turned around', () => {
  expect(titles({ sort: { by: 'composer', down: true } }).slice(2)).toEqual(['Northbound', 'The Water Is Wide']);
});
