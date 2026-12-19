import { fireEvent, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderWithEditor } from '@/test/renderWithEditor';
import { EditableScore } from './EditableScore';

// Drawing and dragging need positions, which the page's own test and the browser tests provide.
vi.mock('@/app/components/score/ScoreView/useDrawnScore', () => {
  const staff = { items: [], measures: [] };
  const headings = [{ title: 'II. Andante', top: 300, left: 20 }];
  const nothing = { host: { current: null }, drawn: staff, beside: staff, both: staff.measures, headings };
  return { useDrawnScore: () => nothing };
});
const setUp = () => {
  const view = renderWithEditor((editor) => <EditableScore editor={editor} zoom={1} />);
  return {
    ...view,
    key: (key: string, more = {}) => fireEvent.keyDown(screen.getByRole('application'), { key, ...more }),
  };
};

test('shows the title of each movement over its first line, as a heading', () => {
  setUp();
  const heading = screen.getByRole('heading', { level: 3, name: 'II. Andante' });
  expect(heading.style.top).toBe('300px');
  expect(heading.style.left).toBe('20px');
});

test('says which note the arrow keys have reached', () => {
  const { key, container } = setUp();
  const spoken = container.querySelector('[aria-live]')!;
  expect(spoken).toBeEmptyDOMElement();
  key('ArrowRight');
  expect(spoken).toHaveTextContent(/G4.*Bar 1, beat 1/);
  key('Escape');
  expect(spoken).toBeEmptyDOMElement();
});

test('changes the selected note from the keyboard', () => {
  const { key, changed } = setUp();
  key('ArrowRight');
  key('ArrowUp');
  expect(changed()!.notes[0].midi).toBe(69);
  key('Delete');
  expect(changed()!.rests).toEqual([{ start: 0, length: 960 }]);
});

test('leaves the browser’s own shortcuts alone', () => {
  const { key, changed } = setUp();
  key('ArrowRight');
  key('ArrowUp', { metaKey: true });
  expect(changed()).toBeUndefined();
});

test('chooses lengths with digits, and fingers with Shift', () => {
  const { key, changed } = setUp();
  key('1', { code: 'Digit1' });
  expect(changed()).toBeUndefined();
  key('ArrowRight');
  key('2', { code: 'Digit2' });
  expect(changed()!.notes[0].length).toBe(1920);
  // Shift changes what the key types.
  key('"', { code: 'Digit2', shiftKey: true });
  expect(changed()!.notes[0].finger).toBe(2);
  const before = changed();
  key('9', { code: 'Digit9' });
  key('%', { code: 'Digit5', shiftKey: true });
  // Only an open string needs no finger, and the first note is G4.
  key(')', { code: 'Digit0', shiftKey: true });
  key('2', { code: 'Digit2', altKey: true });
  expect(changed()).toBe(before);
});

test('chooses strings with their letters, where the note can be played', () => {
  const { key, changed } = setUp();
  key('g');
  expect(changed()).toBeUndefined();
  key('ArrowRight');
  key('e');
  key('a');
  key('g', { altKey: true });
  expect(changed()).toBeUndefined();
  key('g');
  expect(changed()!.notes[0].string).toBe('G');
});
