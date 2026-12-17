import { chooseLevel, close, download, exported, openApp, openSetting, reachPractice, SAVE_FILE } from './helpers';
import { expect, test } from './test';

test('exports the score at the chosen difficulty', async ({ page }) => {
  await reachPractice(page);
  const beginner = await exported(page, 'For other music apps MusicXML');
  expect(beginner.name).toBe('northbound-beginner.musicxml');
  await chooseLevel(page, 'Expert');
  const expert = await exported(page, 'For other music apps MusicXML');
  expect(expert.name).toBe('northbound-expert.musicxml');
  const count = (file: { bytes: Buffer }) => file.bytes.toString().split('<note>').length;
  expect(count(expert)).toBeGreaterThan(count(beginner));
});

test('exports a PDF', async ({ page }) => {
  await reachPractice(page);
  const pdf = await exported(page, 'To print PDF');
  expect(pdf.name).toBe('northbound-beginner.pdf');
  expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.bytes.length).toBeGreaterThan(5000);
});

test('prints with finger numbers, only on unusual strings at first, and pencil marks', async ({ page }) => {
  await reachPractice(page);
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: 'To print PDF', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Print the score' });
  await expect(dialog.getByRole('switch')).toHaveCount(2);
  await expect(dialog.getByRole('switch', { name: 'Finger numbers' })).toBeChecked();
  await expect(dialog.getByRole('switch', { name: 'Pencil marks' })).toBeChecked();
  await expect(dialog.getByRole('radio', { name: 'Only where the string isn’t the usual one' })).toBeChecked();
  await close(page);
});

test('exports three different audio tracks', async ({ page }) => {
  await reachPractice(page);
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

test('saves a song to the computer and reopens it with the same settings', async ({ page }) => {
  await reachPractice(page);
  await openSetting(page, 'Sound');
  await page.getByRole('radio', { name: 'No backing' }).check({ force: true });
  await close(page);
  await page.getByRole('slider', { name: 'Position' }).fill('6');
  const saved = await download(page, SAVE_FILE);
  expect(saved.name).toBe('northbound.ffortissimo');

  await openApp(page, 'unsupported');
  await page.getByLabel('Open saved music').setInputFiles({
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
