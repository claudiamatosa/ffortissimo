import { expect, test } from 'vitest';
import { drawable, SPACER } from './drawable';

test('adds a sign after each note with a break, and nowhere else', () => {
  const plain = '<note><rest/></note>';
  const broken = '<note><notations><articulations><caesura/></articulations></notations></note>';
  const result = drawable(plain + broken + plain);
  expect(result.match(/\/\/<\/words>/g)).toHaveLength(1);
  expect(result.startsWith(`${plain + broken}<direction`)).toBe(true);
  expect(result.endsWith(plain)).toBe(true);
  expect(drawable(plain)).toBe(plain);
});

test('puts hidden words as wide as each movement title under it, to leave space between the heading and the music', () => {
  const title =
    '<direction placement="above" id="movement-4"><direction-type><words>II. Andante</words></direction-type></direction>';
  const drawn = drawable(`<measure>${title}<note/></measure>`);
  expect(drawn).toContain(`<words>${SPACER}</words></direction-type></direction>${title}`);
  expect(
    drawable('<measure><direction><direction-type><words>dolce</words></direction-type></direction></measure>'),
  ).not.toContain(SPACER);
});
