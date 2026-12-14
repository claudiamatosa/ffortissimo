import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { placesFor } from '@/core/score/strings';
import { Fingerboard } from './Fingerboard';

const along = (finger: Element) => Number((finger as HTMLElement).style.getPropertyValue('--along'));
const fingers = () => [...screen.getByTestId('fingerboard').querySelectorAll('div[translate] > span')];

test('puts a finger on every string, further along the lower ones', () => {
  render(<Fingerboard midi={69} places={placesFor({ midi: 69 }, 0)} current="D" />);
  expect(screen.getByTestId('fingerboard')).toHaveTextContent('EA0D4G4');
  const [open, fourth, high] = fingers().map(along);
  expect(open).toBe(0);
  expect(fourth).toBeGreaterThan(0.4);
  expect(high).toBeGreaterThan(fourth);
});

test('keeps the highest notes on the board', () => {
  render(<Fingerboard midi={100} places={placesFor({ midi: 100 }, 0)} current="E" />);
  expect(along(fingers()[0])).toBeLessThan(1);
});
