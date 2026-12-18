import { readFileSync } from 'node:fs';
import { changes, score, shows } from './editor';
import {
  chooseFile,
  close,
  exported,
  fixture,
  openApp,
  openForSheet,
  openSetting,
  practise,
  reachSheet,
  saved,
  songRows,
  toArrange,
  toPractice,
  toSongs,
} from './helpers';
import { expect, test } from './test';

test('opens sheet music straight away, ready to play', async ({ page }) => {
  await reachSheet(page);
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Level, / })).toHaveCount(0);
  await expect(page.getByTestId('measure')).toContainText('Bar 1 of 16');
});

test('keeps slurs and ties, to see, change and export', async ({ page }) => {
  const xml = readFileSync(fixture('violin-only.musicxml'), 'utf8');
  // A slur over the first three notes.
  let note = 0;
  const slurred = xml.replace(/<\/note>/g, (end) => {
    const type = { 1: 'start', 3: 'stop' }[++note];
    return type ? `<notations><slur type="${type}" number="1"/></notations>${end}` : end;
  });
  await openApp(page);
  const file = { name: 'slurs.musicxml', mimeType: 'text/xml', buffer: Buffer.from(slurred) };
  await page.getByLabel('Choose a file').setInputFiles(file);
  await expect(page.getByTestId('score-view').locator('.vf-curve')).toHaveCount(1);
  const written = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  expect(written.match(/<slur /g)).toHaveLength(2);
  if (test.info().project.name === 'phone') return;
  await toArrange(page);
  await page.locator('.vf-note').first().waitFor();
  await score(page).press('ArrowRight');
  await shows(page, /On this note.*Slur/);
});

test('practises with the piano and the metronome', async ({ page }) => {
  await reachSheet(page);
  await toPractice(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
  await openSetting(page, 'Sound');
  await expect(page.getByRole('group', { name: 'What plays with the violin' }).getByRole('radio')).toHaveCount(2);
  await expect(page.getByRole('radio', { name: 'Backing', exact: true })).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Metronome' })).toBeChecked();
  await close(page);
  await expect(page.getByTestId('difficulty')).toHaveCount(0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('measure')).toContainText(/Bar \d+ of 16 · Beat \d/);
  await expect
    .poll(async () => (await page.getByTestId('playback-time').textContent())?.startsWith('0:00'))
    .toBe(false);
});

test('edits a song from sheet music', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'The editor needs a bigger screen.');
  await reachSheet(page);
  await toArrange(page);
  await page.locator('.vf-note').first().waitFor();
  await expect(page.getByRole('radio', { name: 'Beginner' })).toHaveCount(0);
  await score(page).focus();
  await page.keyboard.press('ArrowRight');
  await shows(page, 'F♯5');
  await page.keyboard.press('ArrowUp');
  await expect(changes(page)).toHaveText('1 change');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(changes(page)).toHaveText('No changes yet');
});

test('exports the violin part and the piano backing', async ({ page }) => {
  await reachSheet(page);
  const xml = await exported(page, 'For other music apps MusicXML');
  expect(xml.bytes.toString()).toContain('<step>F</step>');
  const backing = await exported(page, 'Backing WAV');
  expect(backing.name).toMatch(/\.wav$/);
  expect(backing.bytes.length).toBeGreaterThan(44 * 1000);
});

test('offers the metronome when the music has no piano part', async ({ page }) => {
  await reachSheet(page, 'violin-only.musicxml');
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
  await expect(page.getByRole('alert')).toContainText('I couldn’t find any music');
  await page.getByLabel('Choose another file').setInputFiles('e2e/fixtures/ode-to-joy.musicxml');
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
});

test('keeps a song from sheet music in this browser', async ({ page }) => {
  await reachSheet(page);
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
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
  // The stand-in reads Ode to Joy, whose title comes first; homr leaves the title empty, so a PDF is named after its file.
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
});

test('warns when a page is hard to read, then reads it anyway', async ({ page }) => {
  await openForSheet(page, 'hard');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'This page may be hard to read' })).toBeVisible();
  await expect(page.getByText(/two-pages\.pdf is small or blurry/)).toBeVisible();
  await page.getByRole('button', { name: 'Read it anyway' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
});

for (const [scenario, title] of [
  ['no-music', 'I couldn’t find any music'],
  ['too-large', 'That file is too large'],
  ['download', 'The reading tools didn’t download'],
] as const)
  test(`says "${title}"`, async ({ page }) => {
    await openForSheet(page, scenario);
    await chooseFile(page, 'two-pages.pdf');
    await expect(page.getByRole('alert')).toContainText(title);
    await expect(page.getByTestId('step').filter({ hasText: 'Stopped here' })).toHaveCount(1);
  });

test('reads several pictures of pages as one piece', async ({ page }) => {
  await openForSheet(page, 'slow');
  await page.getByLabel('Choose a file').setInputFiles([fixture('page-2.png'), fixture('page-1.png')]);
  await expect(page.getByText('Opened page-1.png, 2 pages')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
});

test('explains a page that was closed while reading, once', async ({ page }) => {
  const note = () => page.evaluate(() => sessionStorage.getItem('making-a-score'));
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  const left = await note();
  expect(left).not.toBeNull();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
  expect(await note()).toBeNull();

  // A phone that runs out of memory closes the page without warning it, so the note stays.
  await page.evaluate((value) => sessionStorage.setItem('making-a-score', value!), left);
  await openForSheet(page, 'slow');
  await expect(page.getByRole('alert')).toContainText('The page closed before your score was ready');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Add a piece' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('stops reading when cancelled', async ({ page }) => {
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Add a piece' })).toBeVisible();
  // The stand-in would have finished by now, and opened the song.
  await page.waitForTimeout(3000);
  await expect(page.getByRole('heading', { level: 1, name: 'Add a piece' })).toBeVisible();
});

test('reads a PDF without WebGPU, with no warning', async ({ page }) => {
  await page.goto('/?sheet=slow&gpu=none#/add');
  await chooseFile(page, 'two-pages.pdf');
  await expect(page.getByRole('heading', { name: 'Reading your sheet music' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy' })).toBeVisible();
});

test.describe('waiting for Let’s practise!', () => {
  test.use({ practisesWhenReady: false });

  test('asks for the details of MusicXML, filled in from it, before practice', async ({ page }) => {
    await openApp(page);
    await chooseFile(page, 'ode-to-joy.musicxml');
    await expect(page.getByText('Ready when you are')).toBeVisible();
    await expect(page.getByLabel('Song name')).toHaveValue('Ode to Joy');
    await page.getByLabel('Song name').fill('Ode to Joy, slowly');
    await page.getByLabel('Link to the original').fill('https://example.org/ode');
    await practise(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Practice Ode to Joy, slowly' })).toBeVisible();
    if ((page.viewportSize()?.width ?? 0) > 700)
      await expect(page.getByRole('link', { name: 'View original' })).toHaveAttribute(
        'href',
        'https://example.org/ode',
      );
    // Back goes to where music is added, not to the details again.
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Add a piece' })).toBeVisible();
  });

  test('goes back to adding music from the details of MusicXML', async ({ page }) => {
    await openApp(page);
    await chooseFile(page, 'ode-to-joy.musicxml');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Add a piece' })).toBeVisible();
  });
});
