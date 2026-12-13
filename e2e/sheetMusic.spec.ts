import { changes, panel, score } from './editor';
import {
  chooseFile,
  close,
  exported,
  fixture,
  openApp,
  openForSheet,
  openSetting,
  reachSheetReady,
  saved,
  songRows,
  toArrange,
  toPractice,
  toSongs,
} from './helpers';
import { expect, test } from './test';

test('opens sheet music straight away, ready to play', async ({ page }) => {
  await reachSheetReady(page);
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Level, / })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Original mix' })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Violin and backing' })).toBeChecked();
  await expect(page.getByText('16 measures, 0:42')).toBeVisible();
});

test('practises with the piano and the metronome', async ({ page }) => {
  await reachSheetReady(page);
  await toPractice(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
  await openSetting(page, 'Sound');
  await expect(page.getByRole('group', { name: 'What plays with the violin' }).getByRole('radio')).toHaveCount(2);
  await expect(page.getByRole('radio', { name: 'Backing', exact: true })).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Metronome' })).toBeChecked();
  await close(page);
  await expect(page.getByTestId('difficulty')).toHaveCount(0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('measure')).toContainText(/Measure \d+ of 16 · Beat \d/);
  await expect
    .poll(async () => (await page.getByTestId('playback-time').textContent())?.startsWith('0:00'))
    .toBe(false);
});

test('edits a song from sheet music', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'The editor needs a bigger screen.');
  await reachSheetReady(page);
  await toArrange(page);
  await page.locator('.vf-note').first().waitFor();
  await expect(page.getByRole('radio', { name: 'Beginner' })).toHaveCount(0);
  await score(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(panel(page)).toContainText('F♯5');
  await page.keyboard.press('ArrowUp');
  await expect(changes(page)).toHaveText('1 change');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(changes(page)).toHaveText('No changes yet');
});

test('exports the violin part and the piano backing', async ({ page }) => {
  await reachSheetReady(page);
  const xml = await exported(page, 'For other music apps MusicXML');
  expect(xml.bytes.toString()).toContain('<step>F</step>');
  const backing = await exported(page, 'Backing WAV');
  expect(backing.name).toMatch(/\.wav$/);
  expect(backing.bytes.length).toBeGreaterThan(44 * 1000);
});

test('offers the metronome when the music has no piano part', async ({ page }) => {
  await reachSheetReady(page, 'violin-only.musicxml');
  await expect(page.getByText('This sheet music has no piano part, so there is no backing track.')).toBeVisible();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(page.getByRole('button', { name: /WAV$/ })).toHaveCount(1);
  await close(page);
  await toPractice(page);
  await openSetting(page, 'Sound');
  await expect(page.getByRole('switch', { name: 'Metronome' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Backing', exact: true })).toHaveCount(0);
});

test('says when a file has no music, and takes another', async ({ page }) => {
  await openApp(page);
  await chooseFile(page, 'no-notes.musicxml');
  await expect(page.getByRole('alert')).toContainText('We couldn’t find any music');
  await page.getByLabel('Choose another file').setInputFiles('e2e/fixtures/ode-to-joy.musicxml');
  await expect(page.getByRole('heading', { level: 1, name: 'Ode to Joy' })).toBeVisible();
});

test('keeps a song from sheet music in this browser', async ({ page }) => {
  await reachSheetReady(page);
  await saved(page);
  await page.reload();
  await toSongs(page);
  await songRows(page).getByRole('link', { name: 'Ode to Joy' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Level, / })).toHaveCount(0);
});

test('reads a PDF, showing the reading steps', async ({ page }) => {
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  await expect(page.getByText('Get the reading tools ready')).toBeVisible();
  await expect(page.getByText(/Page \d of 2/)).toBeVisible();
  await expect(page.getByText('Uses homr (https://github.com/liebharc/homr), licensed under AGPL-3.0')).toBeVisible();
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
  // The stand-in reads Ode to Joy, whose title comes first; homr leaves the title empty, so a PDF is named after its file.
  await expect(page.getByRole('heading', { level: 1, name: 'Ode to Joy' })).toBeVisible();
});

test('warns when a page is hard to read, then reads it anyway', async ({ page }) => {
  await openForSheet(page, 'hard');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'This page may be hard to read' })).toBeVisible();
  await expect(page.getByText(/two-pages\.pdf is small or blurry/)).toBeVisible();
  await page.getByRole('button', { name: 'Read it anyway' }).click();
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
});

for (const [scenario, title] of [
  ['no-music', 'We couldn’t find any music'],
  ['too-large', 'That file is too large'],
  ['download', 'The reading tools didn’t download'],
] as const)
  test(`says "${title}"`, async ({ page }) => {
    await openForSheet(page, scenario);
    await chooseFile(page, 'two-pages.pdf');
    await expect(page.getByRole('alert')).toContainText(title);
    await expect(page.getByText('A note on reading')).toBeVisible();
  });

test('reads several pictures of pages as one piece', async ({ page }) => {
  await openForSheet(page, 'slow');
  await page.getByLabel('Choose a file').setInputFiles([fixture('page-2.png'), fixture('page-1.png')]);
  await expect(page.getByText('Opened page-1.png, 2 pages')).toBeVisible();
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
});

test('explains a page that was closed while reading, once', async ({ page }) => {
  const note = () => page.evaluate(() => sessionStorage.getItem('making-a-score'));
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  const left = await note();
  expect(left).not.toBeNull();
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
  expect(await note()).toBeNull();

  // A phone that runs out of memory closes the page without warning it, so the note stays.
  await page.evaluate((value) => sessionStorage.setItem('making-a-score', value!), left);
  await openForSheet(page, 'slow');
  await expect(page.getByRole('alert')).toContainText('The page closed before your score was ready');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Make a violin score' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('stops reading when cancelled', async ({ page }) => {
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Make a violin score' })).toBeVisible();
  // The stand-in would have finished by now, and opened the song.
  await page.waitForTimeout(3000);
  await expect(page.getByRole('heading', { level: 1, name: 'Make a violin score' })).toBeVisible();
});

test('reads a PDF without WebGPU, with no warning', async ({ page }) => {
  await page.goto('/?sheet=slow&gpu=none#/add');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  await expect(page.getByText(/^Check the violin part against the page/)).toBeVisible();
});
