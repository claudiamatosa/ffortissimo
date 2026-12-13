import { composeStories, type Meta, type StoryObj, setProjectAnnotations } from '@storybook/react-vite';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import english from '@/i18n/en.json';
import { fakeAudio } from '@/test/fakeAudio';
import preview from '../../.storybook/preview';

type Stories = { default: Meta } & Record<string, StoryObj>;
const files = import.meta.glob<Stories>('/src/**/*.stories.tsx', { eager: true });
const components = Object.keys(import.meta.glob('/src/**/components/*/*/*.tsx')).filter(
  (path) => !/\.\w+\.tsx$/.test(path),
);
const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/'));

/** Shown in the stories of the parts they belong to, or too small for one. */
const WITHOUT = new Set([
  'AudioTools',
  'BackToSongs',
  'DraftRest',
  'ExcerptLine',
  'ExcerptNote',
  'ExcerptSign',
  'KeyboardHelp',
  'ModeTabs',
  'ScoreDraft',
  'ScorePaper',
  'ShowSwitches',
  'SongShell',
  'SortHeading',
  'SoundSlider',
  'SpanHandle',
  'UndoRedo',
]);

setProjectAnnotations(preview);
beforeEach(() => void fakeAudio());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('gives every component a story', () => {
  const told = new Set(Object.keys(files).map(folderOf));
  const missing = components.filter((path) => !told.has(folderOf(path)) && !WITHOUT.has(path.split('/').at(-2)!));
  expect(missing).toEqual([]);
});

test('names stories after the folders of their components', () => {
  const wrong = Object.entries(files).filter(([path, { default: meta }]) => {
    const category = path.split('/components/')[1]?.split('/')[0];
    return category && meta.title?.split('/').at(-2)?.toLowerCase() !== category;
  });
  expect(wrong.map(([path]) => path)).toEqual([]);
});

const stories = Object.values(files).flatMap((file) =>
  Object.entries(composeStories(file as never) as Record<string, React.ComponentType>).map(
    ([name, Story]) => [`${file.default.title}/${name}`, Story] as const,
  ),
);
test.each(stories)('shows %s', async (_, Story) => {
  const problems = vi.spyOn(console, 'error');
  const { container } = render(<Story />);
  // Songs take a moment to open.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  expect(screen.queryByText(english['songs.opening'])).not.toBeInTheDocument();
  expect(container.querySelector('div > div')?.childNodes.length).toBeGreaterThan(0);
  expect(problems.mock.calls).toEqual([]);
});
