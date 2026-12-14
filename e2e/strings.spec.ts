import { changes, openPanel, panel, pressDetail, score, shows } from './editor';
import {
  close,
  exported,
  openShow,
  reachEditor,
  reachPractice,
  reachReady,
  reachSheetReady,
  toPractice,
} from './helpers';
import { expect, type Page, test } from './test';

/** The example song starts G4 A4 B4 C5 D5, and goes on in the same way. */
const strings = (page: Page) => page.getByTestId('score-view').getByText(/^[GDAE] string$/);
const numbers = (page: Page) =>
  page
    .getByTestId('score-view')
    .locator('text')
    .filter({ hasText: /^[0-4]$/ });
const needsEditor = () => test.skip(test.info().project.name === 'phone', 'The editor needs a bigger screen.');

test('shows strings and finger numbers on the music, until they are switched off', async ({ page }) => {
  await reachPractice(page);
  await expect(strings(page).first()).toHaveText('D string');
  await expect(strings(page).nth(1)).toHaveText('A string');
  const before = await numbers(page).count();
  expect(before).toBeGreaterThan(5);
  await openShow(page);
  await page.getByRole('switch', { name: 'Strings' }).click();
  await expect(strings(page)).toHaveCount(0);
  await page.getByRole('switch', { name: 'Finger numbers' }).click();
  // What is left is the time signature, if it is written as text.
  await expect.poll(() => numbers(page).count()).toBeLessThan(5);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await expect(strings(page)).toHaveCount(0);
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

test('asks what to print', async ({ page }) => {
  await reachReady(page);
  const all = await exported(page, 'To print PDF');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: 'To print PDF' }).click();
  const dialog = page.getByRole('dialog', { name: 'Print the score' });
  for (const name of ['Strings', 'Finger numbers']) await dialog.getByRole('switch', { name }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Save as PDF' }).click(),
  ]);
  const plain = await (await download.createReadStream()).toArray();
  expect(Buffer.concat(plain).length).toBeLessThan(all.bytes.length);
  await expect(dialog).toHaveCount(0);
  // The music on the page still has them.
  await expect(strings(page).first()).toBeVisible();
});

test('leaves printing with Escape, back where it was opened', async ({ page }) => {
  await reachReady(page);
  const button = page.getByRole('button', { name: 'Export', exact: true });
  await button.click();
  await page.getByRole('button', { name: 'To print PDF' }).click();
  await close(page);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('works out strings for sheet music, and writes them in the exported file', async ({ page }) => {
  await reachSheetReady(page);
  await toPractice(page);
  // Starts on F sharp above the open E string.
  await expect(strings(page).first()).toHaveText('E string');
  const xml = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  expect(xml).toContain('<fingering>1</fingering><string>1</string>');
});
