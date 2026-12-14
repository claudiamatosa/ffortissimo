import {
  close,
  download,
  openSetting,
  reachEditor,
  reachPractice,
  SAVE_FILE,
  saved,
  songRows,
  toPractice,
  toSongs,
  withSong,
} from './helpers';
import { expect, type Page, test } from './test';

const status = (page: Page) => page.getByTestId('save-status');
const reminder = (page: Page) => page.getByRole('status').filter({ hasText: 'only in this browser' });
const DAY = 86_400_000;

test('reminds to save a copy after a change, and says when it is out of date', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones cannot change notes');
  await reachEditor(page);
  await expect(status(page)).toHaveText('Only in this browser');
  await page.getByRole('application').press('ArrowRight');
  await page.getByRole('application').press('ArrowUp');
  await toPractice(page);
  await expect(reminder(page)).toBeVisible();
  const started = page.waitForEvent('download');
  await reminder(page).getByRole('button', { name: 'Save a copy' }).click();
  expect((await started).suggestedFilename()).toBe('northbound.ffortissimo');
  await expect(reminder(page)).toHaveCount(0);
  await expect(status(page)).toHaveText('Copy saved today');

  // Practice settings don't count as changes.
  await openSetting(page, 'Speed');
  await page.getByRole('button', { name: 'Slower' }).click();
  await close(page);
  await expect(status(page)).toHaveText('Copy saved today');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(status(page)).toHaveText('Changed since the last copy');
  await page.reload();
  await expect(status(page)).toHaveText('Changed since the last copy');
  await expect(reminder(page)).toHaveCount(0);
});

test('asks once for each song', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones cannot change notes');
  await reachEditor(page);
  await page.getByRole('application').press('ArrowRight');
  await page.getByRole('application').press('ArrowUp');
  await toPractice(page);
  await reminder(page).getByRole('button', { name: 'Not now' }).click();
  await expect(reminder(page)).toHaveCount(0);
  await saved(page);
  await page.reload();
  await expect(status(page)).toHaveText('Only in this browser');
  await expect(reminder(page)).toHaveCount(0);
});

test('reminds on Your songs after a week, and saves the songs that are chosen', async ({ page }) => {
  await reachPractice(page);
  await saved(page);
  await toSongs(page);
  await songRows(page).first().waitFor();
  await expect(reminder(page)).toHaveCount(0);

  await page.clock.setSystemTime(Date.now() + 8 * DAY);
  await page.reload();
  await expect(reminder(page)).toContainText('1 song is only in this browser');
  await reminder(page).getByRole('button', { name: 'Choose songs to save' }).click();
  const dialog = page.getByRole('dialog', { name: 'Save songs to your computer' });
  expect((await download(page, 'Save a copy of northbound')).name).toBe('northbound.ffortissimo');
  await expect(dialog).toContainText('Copy saved today');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(reminder(page)).toHaveCount(0);

  // A new name isn't in the file.
  await withSong(page, 'northbound', 'Edit details');
  await page.getByLabel('Song name').fill('Southbound');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'More for Southbound' }).click();
  await expect(page.getByText('Changed since the last copy')).toBeVisible();
});

test('leaves the reminder for a month after "Not now"', async ({ page }) => {
  await reachPractice(page);
  await saved(page);
  await toSongs(page);
  const start = Date.now();
  await page.clock.setSystemTime(start + 8 * DAY);
  await page.reload();
  await reminder(page).getByRole('button', { name: 'Not now' }).click();
  await expect(reminder(page)).toHaveCount(0);
  await page.clock.setSystemTime(start + 30 * DAY);
  await page.reload();
  await songRows(page).first().waitFor();
  await expect(reminder(page)).toHaveCount(0);
  await page.clock.setSystemTime(start + 40 * DAY);
  await page.reload();
  await expect(reminder(page)).toBeVisible();
});

test('counts a song opened from a file as saved', async ({ page }) => {
  await reachPractice(page);
  const file = await download(page, SAVE_FILE);
  await page.goto('/?engine=ok#/add');
  await page
    .getByLabel('Open a saved file')
    .setInputFiles({ name: file.name, mimeType: 'application/octet-stream', buffer: file.bytes });
  await expect(status(page)).toHaveText('Copy saved today');
});

test('opens a song with its play button', async ({ page }) => {
  await reachPractice(page);
  await saved(page);
  await toSongs(page);
  const row = songRows(page).first();
  const play = (await row.locator('svg').first().boundingBox())!;
  await page.mouse.click(play.x + play.width / 2, play.y + play.height / 2);
  await expect(page.getByRole('heading', { level: 1, name: 'Practice northbound' })).toBeVisible();
});
