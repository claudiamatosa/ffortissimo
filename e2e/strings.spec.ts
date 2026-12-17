import { changes, openPanel, panel, pressDetail, score, shows } from './editor';
import { close, exported, openShow, reachEditor, reachPractice, reachSheet, saved, toPractice } from './helpers';
import { expect, type Page, test } from './test';

const numbers = (page: Page) =>
  page
    .getByTestId('score-view')
    .locator('text')
    .filter({ hasText: /^[0-4]$/ });
const needsEditor = () => test.skip(test.info().project.name === 'phone', 'The editor needs a bigger screen.');

test('shows finger numbers only on unusual strings at first, or on every note, until they are switched off', async ({
  page,
}) => {
  await reachPractice(page);
  // Strings and note names aren't written on the music.
  await expect(page.getByTestId('score-view').locator('[class~="osmd-lyrics"]')).toHaveCount(0);
  // Only the notes away from their usual string have a number.
  const before = await numbers(page).count();
  await openShow(page);
  await expect(page.getByRole('switch', { name: 'Strings' })).toHaveCount(0);
  await expect(page.getByRole('switch', { name: 'Note names' })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Only where the string isn’t the usual one' })).toBeChecked();
  await page.getByRole('radio', { name: 'On every note' }).check({ force: true });
  await expect.poll(() => numbers(page).count()).toBeGreaterThan(Math.max(5, before));
  await page.getByRole('switch', { name: 'Finger numbers' }).click();
  // What is left is the time signature, if it is written as text.
  await expect.poll(() => numbers(page).count()).toBeLessThan(5);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await expect.poll(() => numbers(page).count()).toBeLessThan(5);
});

test('says how the note that is played is played', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'Phones have no room for Playing help.');
  await reachPractice(page);
  await openShow(page);
  const help = page.getByRole('complementary', { name: 'Playing help' });
  await expect(help).toContainText('G, third finger');
  await expect(help).toContainText('on the D string');
  await page.getByRole('region', { name: /^Score, scrollable/ }).press('ArrowRight');
  await expect(help).toContainText('A, open string');
  await expect(help.getByTestId('fingerboard')).toBeVisible();
  // An open string has no finger: the string itself is bolder.
  await expect(help.getByTestId('fingerboard')).toHaveText('EADG');
  await expect(help.getByTestId('fingerboard').locator('[data-played]')).toHaveText('A');
});

test('puts a finger on the fingerboard right where it presses', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'Phones have no room for Playing help.');
  await reachPractice(page);
  await openShow(page);
  const board = page.getByRole('complementary', { name: 'Playing help' }).getByTestId('fingerboard');
  await expect(board).toBeVisible();
  // G with the third finger on the D string, five semitones up: the third of the lines for first position.
  const [finger, line] = await board.evaluate((element) => {
    const middle = (part: Element) => {
      const { left, width } = part.getBoundingClientRect();
      return left + width / 2;
    };
    const strings = element.querySelectorAll(':scope > div');
    const places = element.querySelectorAll(':scope > span');
    return [middle(strings[2].querySelector('span')!), middle(places[3])];
  });
  expect(Math.abs(finger - line)).toBeLessThan(1.5);
});

test('collapses the fingerboard, also for the next visit', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'Phones have no room for Playing help.');
  await reachPractice(page);
  await openShow(page);
  const board = page.getByTestId('fingerboard');
  await expect(board).toBeVisible();
  const arrow = page.getByRole('button', { name: 'Fingerboard' });
  await arrow.click();
  await expect(board).toBeHidden();
  await expect(page.getByText('G, third finger')).toBeVisible();
  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await openShow(page);
  await expect(arrow).toHaveAttribute('aria-expanded', 'false');
  await arrow.press('Enter');
  await expect(board).toBeVisible();
});

test('chooses another string for a note, with the keyboard or in the panel', async ({ page }) => {
  needsEditor();
  await reachEditor(page);
  await score(page).focus();
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
  await shows(page, /A string\s*open/);
  await page.keyboard.press('d');
  await shows(page, /Finger\s*4/);
  await expect(page.getByRole('radio', { name: /^D string/ })).toBeChecked();
  await page.getByRole('radio', { name: /^G string/ }).check({ force: true });
  await shows(page, /G string\s*finger 4, high/);
  await expect(changes(page)).toHaveText('2 changes');
  await pressDetail(page, 'Remove G string');
  await expect(page.getByRole('radio', { name: /^A string/ })).toBeChecked();
});

test('chooses a string for every later note of the same pitch', async ({ page }) => {
  needsEditor();
  await reachEditor(page);
  await score(page).focus();
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
  await openPanel(page, 'Selected note');
  await panel(page).getByRole('switch', { name: 'The next A too' }).click();
  await page.getByRole('radio', { name: /^D string/ }).check({ force: true });
  await expect(page.getByText(/later notes? changed too/)).toBeVisible();
  // Five notes later, the next A.
  await score(page).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await shows(page, /Finger\s*4/);
  await page.keyboard.press('ControlOrMeta+z');
  await shows(page, /Finger\s*0/);
  await expect(changes(page)).toHaveText('No changes yet');
});

test('prints without finger numbers when asked, and the page keeps them', async ({ page }) => {
  await reachPractice(page);
  await openShow(page);
  await page.getByRole('radio', { name: 'On every note' }).check({ force: true });
  await close(page);
  const dialog = page.getByRole('dialog', { name: 'Print the score' });
  const print = async (choose: () => Promise<void>) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click();
    await page.getByRole('button', { name: 'To print PDF' }).click();
    await choose();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('button', { name: 'Save as PDF' }).click(),
    ]);
    const parts = await (await download.createReadStream()).toArray();
    await expect(dialog).toHaveCount(0);
    return Buffer.concat(parts).length;
  };
  const all = await print(() => dialog.getByRole('radio', { name: 'On every note' }).check({ force: true }));
  const plain = await print(() => dialog.getByRole('switch', { name: 'Finger numbers' }).click());
  expect(plain).toBeLessThan(all);
  // The music on the page still has them.
  await expect.poll(() => numbers(page).count()).toBeGreaterThan(5);
});

test('leaves printing with Escape, back where it was opened', async ({ page }) => {
  await reachPractice(page);
  const button = page.getByRole('button', { name: 'Export', exact: true });
  await button.click();
  await page.getByRole('button', { name: 'To print PDF' }).click();
  await close(page);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('works out strings for sheet music, and writes them in the exported file', async ({ page }) => {
  await reachSheet(page);
  await toPractice(page);
  const xml = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  expect(xml).toContain('<fingering>1</fingering><string>1</string>');
});
