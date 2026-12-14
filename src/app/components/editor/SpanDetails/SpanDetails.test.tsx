import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { sampleOpen } from '@/test/projects';
import { renderWithEditor } from '@/test/renderWithEditor';
import { SpanDetails } from './SpanDetails';

const { score } = sampleOpen();
const setUp = (slur: number) =>
  renderWithEditor((editor) => editor.note?.spans && <SpanDetails editor={editor} note={editor.note} span="slur" />, {
    selected: 960,
    score: { ...score, notes: score.notes.map((n, i) => (i === 1 ? { ...n, spans: { slur } } : n)) },
  });
const spans = (from: ReturnType<typeof setUp>) =>
  from.changed()!.notes.flatMap((n) => (n.spans ? [[n.start, n.spans.slur]] : []));

test.each([
  ['Start earlier', [[0, 2880]]],
  ['Start later', [[1920, 2880]]],
  ['End earlier', [[960, 1920]]],
  ['End later', [[960, 3840]]],
  ['Delete', []],
])('%s', async (name, expected) => {
  const view = setUp(2880);
  expect(screen.getByText('Measure 1, beat 2')).toBeInTheDocument();
  expect(screen.getByText('Measure 1, beat 4')).toBeInTheDocument();
  await view.press(name);
  expect(spans(view)).toEqual(expected);
});

test('always covers two notes', () => {
  setUp(1920);
  expect(screen.getByRole('button', { name: 'Start later' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'End earlier' })).toBeDisabled();
});
