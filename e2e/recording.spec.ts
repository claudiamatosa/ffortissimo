import { unzipSync } from 'fflate';
import { close, download, exported, newSong, SAVE_FILE, saved, songRows, toPractice, toSongs } from './helpers';
import { refuseMicrophone, singInto } from './microphone';
import { expect, type Page, test } from './test';

test.beforeEach(() => {
  test.skip(test.info().project.name === 'phone', 'Composing needs a bigger screen.');
});

const pitches = async (page: Page) => {
  const xml = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  return [...xml.matchAll(/<step>(.)<\/step>(?:<alter>(-?1)<\/alter>)?<octave>(\d)/g)].map(
    ([, step, alter, octave]) => `${step}${alter === '1' ? '#' : alter === '-1' ? 'b' : ''}${octave}`,
  );
};
const recordButton = (page: Page) => page.getByRole('button', { name: 'Record', exact: true });
/** Records until a measure has begun, the first one after reading where the sound stays. */
async function record(page: Page, until: number) {
  await recordButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'Record into this page' });
  if (await dialog.isVisible()) await dialog.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText(`Bar ${until}`, { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Stop recording' }).click();
}
const TUNE = [62, 64, 66, 67];
const WRITTEN = ['D4', 'E4', 'F#4', 'G4'];

test('writes what is sung on an empty page, and keeps it with the sound', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1') && !/^(blob|data):/.test(request.url()))
      outside.push(request.url());
  });
  await singInto(page, TUNE);
  await newSong(page);
  await recordButton(page).click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Get ready')).toBeVisible();
  // Notes appear while the recording goes on.
  await expect(page.getByTestId('beat-marker')).toBeVisible();
  await expect(page.locator('.vf-notehead').nth(1)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible();
  await expect(page.getByText('Bar 2', { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press('r');
  await expect(page.getByText('4 notes written.')).toBeVisible();
  expect(await pitches(page)).toEqual(WRITTEN);

  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  expect(await pitches(page)).toEqual(WRITTEN);
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const { bytes } = await download(page, new RegExp(SAVE_FILE));
  await close(page);
  const voices = Object.entries(unzipSync(new Uint8Array(bytes))).filter(([name]) => name.startsWith('voice/'));
  expect(voices).toHaveLength(1);
  expect(voices[0][1].length).toBeGreaterThan(10_000);
  expect(outside).toEqual([]);
});

test('goes on after the last note, then changes the rhythm and undoes it', async ({ page }) => {
  await singInto(page, TUNE);
  await newSong(page);
  await page.keyboard.type('c');
  await record(page, 3);
  expect(await pitches(page)).toEqual(['C5', ...WRITTEN]);
  await page.getByRole('radio', { name: 'As sung' }).click({ force: true });
  await expect(page.getByRole('radio', { name: 'As sung' })).toBeChecked();
  expect(await pitches(page)).toEqual(['C5', ...WRITTEN]);
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click();
  expect(await pitches(page)).toEqual(['C5']);
});

test('records over the measure that is chosen', async ({ page }) => {
  await singInto(page, TUNE);
  await newSong(page);
  await page.keyboard.type('cdefgab');
  await page.keyboard.press('Escape');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft');
  await record(page, 2);
  // Only the first measure: the others were not recorded.
  expect(await pitches(page)).toEqual([...WRITTEN, 'G5', 'A5', 'B5']);
});

test('writes what was recorded when someone leaves', async ({ page }) => {
  await singInto(page, TUNE);
  await newSong(page);
  await recordButton(page).click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Bar 2', { exact: true })).toBeVisible({ timeout: 20_000 });
  await toSongs(page);
  await songRows(page).first().getByRole('link').first().click();
  await page.locator('.vf-note').first().waitFor();
  expect(await pitches(page)).toEqual(WRITTEN);
});

test('plays what was recorded, in every mode', async ({ page }) => {
  await singInto(page, TUNE);
  await newSong(page);
  await record(page, 2);
  await toPractice(page);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.locator('.vf-stavenote').first()).toBeVisible();
});

test('says when nothing was heard, and changes nothing', async ({ page }) => {
  await singInto(page, [0]);
  await newSong(page);
  await page.keyboard.type('c');
  await record(page, 2);
  await expect(page.getByText(/^No notes were heard/)).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  expect(await pitches(page)).toEqual(['C5']);
});

for (const [name, text] of [
  ['NotAllowedError', /^The microphone isn’t allowed/],
  ['NotFoundError', /^No microphone was found/],
  ['NotReadableError', /^The microphone couldn’t be used/],
] as const)
  test(`says what to do after a ${name}`, async ({ page }) => {
    await refuseMicrophone(page, name);
    await newSong(page);
    await recordButton(page).click();
    await page.getByRole('button', { name: 'Use the microphone' }).click();
    await expect(page.getByText(text)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  });

test('shows the voice over the notes and plays it, also after a reload', async ({ page }) => {
  await singInto(page, TUNE);
  await newSong(page);
  await record(page, 2);
  const line = page.getByTestId('voice-line');
  await expect(line).toBeVisible();
  const start = () => line.locator('path').evaluate((path) => (path as SVGGraphicsElement).getBBox().x);
  const before = await start();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();

  await saved(page);
  await page.reload();
  await expect(line).toBeVisible();
  expect(await start()).toBeCloseTo(before, 0);

  await page.getByRole('button', { name: 'Sound, Voice + metronome' }).click();
  await page.getByRole('switch', { name: 'Show your voice' }).click();
  await expect(line).toBeHidden();
  await page.getByRole('switch', { name: 'Show your voice' }).click();
  await close(page);

  // Only Compose has it.
  await toPractice(page);
  await expect(page.locator('.vf-note').first()).toBeVisible();
  await expect(line).toBeHidden();
  await expect(page.getByRole('button', { name: /^Sound, Metronome only|^More/ }).first()).toBeVisible();
});

test('records into an imported song, and stops at its last measure', async ({ page }) => {
  await singInto(page, TUNE);
  await page.goto('/?engine=ok#/add');
  await page.getByLabel('Choose a file').setInputFiles('e2e/fixtures/ode-to-joy.musicxml');
  // Waiting here lets the score that is ready open, as the test setup presses "Let’s practise!".
  await expect(page).toHaveURL(/practice$/);
  await page.getByRole('link', { name: 'Compose' }).click();
  // The last note, chosen with the keyboard, which every browser can reach.
  await page.locator('[data-score-keys]').focus();
  for (let i = 0; i < 80; i++) await page.keyboard.press('ArrowRight');
  await recordButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'Record into this page' });
  if (await dialog.isVisible()) await dialog.getByRole('button', { name: 'Use the microphone' }).click();
  // Nobody presses stop: the song has no more measures, as the backing follows them.
  await expect(page.getByText(/^\d+ notes? written\./)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('measure')).toContainText(/of 16/);
});
