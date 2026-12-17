import { expect, test } from 'vitest';
import { placeCard, ringAround } from './place';

const window = { width: 1440, height: 900 };
const card = { width: 400, height: 300 };

test('with nothing to point at, the card is in the middle', () => {
  expect(placeCard(undefined, card, window)).toEqual({ top: 300, left: 520 });
});

test('goes below what it is about, centred on it', () => {
  expect(placeCard({ top: 384, left: 12, width: 1416, height: 90 }, card, window)).toEqual({ top: 490, left: 520 });
});

test('goes above a bar at the bottom', () => {
  expect(placeCard({ top: 724, left: 0, width: 1440, height: 144 }, card, window)).toEqual({ top: 408, left: 520 });
});

test('goes beside a tall panel, on the side with room', () => {
  expect(placeCard({ top: 80, left: 16, width: 252, height: 636 }, card, window)).toEqual({ top: 248, left: 284 });
  expect(placeCard({ top: 80, left: 1172, width: 252, height: 636 }, card, window)).toEqual({ top: 248, left: 756 });
});

test('covers a corner of something with no room on any side', () => {
  expect(placeCard({ top: 80, left: 16, width: 1300, height: 760 }, card, window)).toEqual({ top: 112, left: 1024 });
});

test('stays in the window beside something near an edge', () => {
  expect(placeCard({ top: 780, left: 24, width: 80, height: 80 }, card, window)).toEqual({ top: 464, left: 16 });
});

test('fills a window that is smaller than the card from the top left', () => {
  expect(placeCard(undefined, card, { width: 390, height: 280 })).toEqual({ top: 8, left: 8 });
  expect(placeCard({ top: 10, left: 10, width: 300, height: 200 }, card, { width: 390, height: 280 })).toEqual({
    top: 16,
    left: 16,
  });
});

test('the ring stands a little outside, and never outside the window', () => {
  expect(ringAround({ top: 100, left: 100, width: 200, height: 50 }, window)).toEqual({
    top: 94,
    left: 94,
    width: 212,
    height: 62,
  });
  expect(ringAround({ top: 0, left: 0, width: 1440, height: 900 }, window)).toEqual({
    top: 2,
    left: 2,
    width: 1436,
    height: 896,
  });
});
