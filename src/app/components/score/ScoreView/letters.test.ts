import { expect, test } from 'vitest';
import { thinStrings } from './letters';

/** One staff, with the words below each note on each line of music: names begin with n, and the others are strings. */
function draw(lines: string[][][]) {
  const page = document.createElement('div');
  const StaffLines = lines.map((notes) => ({
    Measures: [
      {
        staffEntries: notes.map((words) => ({
          LyricsEntries: words.map((text) => {
            const SVGNode = page.appendChild(document.createElement('i'));
            SVGNode.textContent = text;
            const VerseNumber = text.startsWith('n') ? '1' : '2';
            return { GraphicalLabel: { SVGNode }, LyricsEntry: { VerseNumber, Text: text } };
          }),
        })),
      },
    ],
  }));
  const MusicSystems = StaffLines.map((line) => ({ StaffLines: [line] }));
  thinStrings({ GraphicSheet: { MusicPages: [{ MusicSystems }] } } as unknown as Parameters<typeof thinStrings>[0]);
  return page;
}

test('leaves a string where it changes, and at the beginning of each line', () => {
  expect(
    draw([
      [['D'], ['D'], ['A'], ['A'], ['D']],
      [['D'], ['D']],
    ]).textContent,
  ).toBe('DADD');
});

test('keeps the name of every note, marked as one', () => {
  const page = draw([
    [
      ['nG', 'D'],
      ['nG', 'D'],
    ],
  ]);
  expect(page.textContent).toBe('nGDnG');
  expect(page.querySelectorAll('[data-name]')).toHaveLength(2);
});
