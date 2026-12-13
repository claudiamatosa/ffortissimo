import { chooseFile, openApp, reachPractice, reachReady, songRows, toPractice } from './helpers';
import { expect, test } from './test';

const importTitle = 'Make a violin score';

test('gives every page its own address', async ({ page }) => {
  await openApp(page);
  await chooseFile(page);
  await expect(page).toHaveURL(/#\/songs\/[\w-]+\/ready$/);
  await toPractice(page);
  await expect(page).toHaveURL(/#\/songs\/[\w-]+\/practice$/);
});

test('moves between pages with the browser’s back and forward buttons', async ({ page }) => {
  await reachPractice(page);
  await page.goBack();
  await expect(page.getByText('Your song is ready')).toBeVisible();
  // Processing is finished, so Back skips it.
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: importTitle })).toBeVisible();
  await page.goForward();
  await expect(page.getByText('Your song is ready')).toBeVisible();
});

test('stops processing when leaving with the back button', async ({ page }) => {
  await openApp(page, 'slow');
  await chooseFile(page);
  await expect(page).toHaveURL(/#\/processing$/);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: importTitle })).toBeVisible();
  await page.waitForTimeout(3500);
  await expect(page.getByRole('heading', { level: 1, name: importTitle })).toBeVisible();
  // There is nothing left to go forward to.
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: importTitle })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
});

test('opens a page that has something to show', async ({ page }) => {
  await page.goto('/?engine=ok#/processing');
  await expect(page.getByRole('heading', { level: 1, name: importTitle })).toBeVisible();
  await page.goto('/?engine=ok#/nowhere');
  await expect(page.getByRole('heading', { level: 1, name: 'Interactive violin practice' })).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
});

test.describe('with a broken page', { tag: '@chrome' }, () => {
  test.use({ expectedErrors: /ResizeObserver is not defined/ });

  test('offers a way back if a page crashes', async ({ page }) => {
    // Breaks drawing on the practice page, which needs the browser’s size observer.
    await reachReady(page);
    await page.evaluate(() => Reflect.deleteProperty(window, 'ResizeObserver'));
    await toPractice(page);
    await expect(page.getByRole('alert')).toContainText('Something went wrong');
    await page.getByRole('link', { name: 'Start again' }).click();
    await expect(songRows(page)).toHaveCount(1);
  });
});

test('skips to the content from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no keyboard');
  await reachReady(page);
  await page.locator('a[href="#content"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/ready$/);
});

test('moves between the modes of a song', async ({ page, isMobile }) => {
  await reachReady(page);
  await page.getByRole('complementary').getByRole('link', { name: 'Practice' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice northbound' })).toBeVisible();
  // Phones have the other mode under More.
  if (isMobile) await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('link', { name: 'Arrange' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Edit northbound' })).toBeVisible();
});

test('reaches the songs from every page', async ({ page }) => {
  const link = page.getByRole('banner').getByRole('link', { name: 'Your songs' });
  await reachReady(page);
  const ready = page.url();
  for (const address of [
    ready,
    ready.replace('ready', 'edit'),
    ready.replace('ready', 'practice'),
    '/?engine=ok#/add',
  ]) {
    await page.goto(address);
    await expect(link).toBeInViewport();
    await link.click();
    await expect(songRows(page)).toHaveCount(1);
  }
  await songRows(page).getByRole('link', { name: 'northbound' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'Your songs' }).click();
  await expect(songRows(page)).toHaveCount(1);
});
