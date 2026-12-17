import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.css'));

// On a phone, 100vh is the window with the bars of the browser hidden, so a page that tall has to be scrolled to its
// end. 100dvh is the part that can be seen.
test('heights follow the part of the window that can be seen', () => {
  expect(files.length).toBeGreaterThan(50);
  expect(files.filter((file) => /\b\d+vh\b/.test(readFileSync(join('src', file), 'utf8')))).toEqual([]);
});
