import {
  chooseLevel,
  close,
  download,
  exported,
  openApp,
  openSetting,
  reachPractice,
  reachReady,
  SAVE_FILE,
} from './helpers';
import { expect, test } from './test';

test('exports the score at the chosen difficulty', async ({ page }) => {
  await reachReady(page);
  const beginner = await exported(page, 'For other music apps MusicXML');
  expect(beginner.name).toBe('northbound-beginner.musicxml');
  await chooseLevel(page, 'Expert');
  const expert = await exported(page, 'For other music apps MusicXML');
  expect(expert.name).toBe('northbound-expert.musicxml');
  const count = (file: { bytes: Buffer }) => file.bytes.toString().split('<note>').length;
  expect(count(expert)).toBeGreaterThan(count(beginner));
});

test('exports a PDF', async ({ page }) => {
  await reachReady(page);
  const pdf = await exported(page, 'To print PDF');
  expect(pdf.name).toBe('northbound-beginner.pdf');
  expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.bytes.length).toBeGreaterThan(5000);
});

test('exports three different audio tracks', async ({ page }) => {
  await reachReady(page);
  const files = [
    await exported(page, 'Backing WAV'),
    await exported(page, 'Backing and metronome WAV'),
    await exported(page, 'Metronome only WAV'),
  ];
  expect(files.map((f) => f.name)).toEqual([
    'northbound-backing.wav',
    'northbound-backing-metronome.wav',
    'northbound-metronome.wav',
  ]);
  for (const { bytes } of files) expect(bytes.subarray(0, 4).toString()).toBe('RIFF');
  expect(files[0].bytes.equals(files[1].bytes)).toBe(false);
  expect(files[1].bytes.equals(files[2].bytes)).toBe(false);
});

test('plays and compares the original with the backing', async ({ page }) => {
  await reachReady(page);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const time = page.getByTestId('playback-time');
  await expect(time).not.toHaveText(/^0:00/);
  await page.getByRole('radio', { name: 'Original mix' }).check({ force: true });
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  const stopped = await time.textContent();
  await page.waitForTimeout(1200);
  await expect(time).toHaveText(stopped!);
});

test('marks the note that is played, and keeps it in view', async ({ page }) => {
  await reachReady(page);
  const current = page.locator('[data-current]');
  await expect(page.locator('.vf-note').first()).toBeAttached();
  await expect(current).toHaveCount(0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(current).toHaveCount(1);
  await expect(current).toBeInViewport();
  const place = async () => (await current.boundingBox())?.x;
  const before = await place();
  await expect.poll(place).not.toBe(before);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(current).toHaveCount(1);
});

test('saves a song to the computer and reopens it with the same settings', async ({ page }) => {
  await reachPractice(page);
  await openSetting(page, 'Sound');
  await page.getByRole('radio', { name: 'No backing' }).check({ force: true });
  await close(page);
  await page.getByRole('slider', { name: 'Position' }).fill('6');
  const saved = await download(page, SAVE_FILE);
  expect(saved.name).toBe('northbound.ffortissimo');

  await openApp(page, 'unsupported');
  await page.getByLabel('Open a saved file').setInputFiles({
    name: saved.name,
    mimeType: 'application/octet-stream',
    buffer: saved.bytes,
  });
  await expect(page.getByRole('heading', { level: 1, name: 'Practice northbound' })).toBeVisible();
  await openSetting(page, 'Sound');
  await expect(page.getByRole('radio', { name: 'No backing' })).toBeChecked();
  await expect(page.getByRole('switch', { name: 'Metronome' })).toBeChecked();
  await expect(page.getByTestId('playback-time')).toHaveText(/^0:06/);
});

test('fits the score and the panel at every width, with the way on in view', async ({ page }) => {
  await reachReady(page);
  for (const width of [360, 701, 834, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const practice = page.getByRole('complementary').getByRole('link', { name: 'Practice' });
    await expect(practice, `${width} pixels wide`).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
