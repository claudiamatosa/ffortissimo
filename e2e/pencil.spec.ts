import type { Locator } from '@playwright/test';
import { changes, score } from './editor';
import { close, exported, openShow, reachPractice, reachSheet, saved, toArrange, toPractice } from './helpers';
import { expect, type Page, test } from './test';

const marks = (page: Page) => page.getByTestId('pencil-marks').first().locator('[data-mark]');
const surface = (page: Page) => page.getByRole('application', { name: /^(Write on the music|Erase)/ });
const tool = (page: Page, name: string) =>
  page.getByRole('toolbar', { name: 'Pencil tools' }).getByRole('button', { name, exact: true });

/** On phones, the pencil is under More. */
async function takePencil(page: Page) {
  const pencil = page.getByRole('button', { name: /^Pencil( ?Write on the music)?$/ });
  if (!(await pencil.isVisible())) await page.getByRole('button', { name: 'More', exact: true }).click();
  await pencil.click();
  await surface(page).waitFor();
}

const middleOf = async (item: Locator) => {
  const box = (await item.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const head = (page: Page, n: number) => middleOf(page.locator('.vf-notehead').nth(n));

/** A ring around the notes from one to another, on the same line of music. */
async function ring(page: Page, from: number, to: number) {
  const [a, b] = [await head(page, from), await head(page, to)];
  const centre = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const across = (b.x - a.x) / 2 + 12;
  for (let i = 0; i <= 24; i++) {
    const angle = Math.PI + (i / 24) * 2 * Math.PI;
    await page.mouse.move(centre.x + across * Math.cos(angle), centre.y + 26 * Math.sin(angle));
    if (i === 0) await page.mouse.down();
  }
  await page.mouse.up();
}
const isAround = async (page: Page, from: number, to: number) => {
  const box = (await marks(page).first().boundingBox())!;
  const [a, b] = [await head(page, from), await head(page, to)];
  return box.x < a.x && box.x + box.width > b.x;
};

/** Types words below the first note, with only the keyboard. */
async function type(page: Page, words: string) {
  await surface(page).press('ArrowRight');
  await surface(page).press('Enter');
  const field = page.getByRole('textbox', { name: 'Words to write' });
  await field.fill(words);
  await field.press('Enter');
}

test.beforeEach(async ({ page }) => {
  await reachSheet(page);
  await toPractice(page);
  await page.locator('.vf-note').first().waitFor();
});

test('keeps a ring around its notes at another size, and after a reload', async ({ page }) => {
  await takePencil(page);
  await ring(page, 1, 2);
  await expect(marks(page)).toHaveCount(1);
  expect(await isAround(page, 1, 2)).toBe(true);
  await tool(page, 'Done').click();
  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await expect(marks(page)).toHaveCount(1);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: Math.round(width * 0.8), height });
  await expect.poll(() => isAround(page, 1, 2)).toBe(true);
});

test('chooses no notes while the pencil is on', async ({ page }) => {
  const place = page.getByTestId('measure');
  const before = await place.textContent();
  await takePencil(page);
  const note = await head(page, 4);
  await page.mouse.click(note.x, note.y);
  await expect(marks(page)).toHaveCount(1);
  await expect(place).toHaveText(before!);
});

test('types words with only the keyboard, undoes and erases them', async ({ page }) => {
  await takePencil(page);
  await type(page, 'light bow here');
  const words = page.getByRole('list', { name: 'Pencil marks' });
  await expect(words).toHaveText('light bow here');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(marks(page)).toHaveCount(0);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(marks(page)).toHaveCount(1);
  await tool(page, 'Erase').click();
  await surface(page).press('ArrowRight');
  // Named with the place in the music beside it, which depends on how the lines fall.
  await expect(page.getByText(/^“light bow here”, Measure \d+, beat \d+$/)).toBeAttached();
  await surface(page).press('Delete');
  await expect(marks(page)).toHaveCount(0);
});

test('erases what is pressed', async ({ page }) => {
  await takePencil(page);
  await ring(page, 1, 2);
  await expect(marks(page)).toHaveCount(1);
  await tool(page, 'Erase').click();
  const box = (await marks(page).first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + 2);
  await expect(marks(page)).toHaveCount(0);
});

test('erases all the marks at once, and undo brings them back', async ({ page }) => {
  await takePencil(page);
  await ring(page, 1, 2);
  await type(page, 'slow');
  await expect(marks(page)).toHaveCount(2);
  await tool(page, 'Erase all').click();
  await expect(marks(page)).toHaveCount(0);
  await expect(tool(page, 'Erase all')).toBeDisabled();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(marks(page)).toHaveCount(2);
});

test('hides marks, and shows them on the full screen to read', async ({ page }) => {
  await takePencil(page);
  await type(page, 'slow');
  await tool(page, 'Done').click();
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
  await expect(marks(page)).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Pencil', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Close full screen' }).click();
  await openShow(page);
  await page.getByRole('switch', { name: 'Pencil marks' }).click();
  await expect(page.getByTestId('pencil-marks')).toHaveCount(0);
});

test('goes with the song to Arrange, where P takes the pencil', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'The editor needs a bigger screen.');
  await takePencil(page);
  await type(page, 'slow');
  await tool(page, 'Done').click();
  await toArrange(page);
  await page.locator('.vf-note').first().waitFor();
  await expect(marks(page)).toHaveCount(1);
  await score(page).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowUp');
  await expect(changes(page)).toHaveText('1 change');
  await page.keyboard.press('p');
  await type(page, 'fast');
  await expect(marks(page)).toHaveCount(2);
  // Marks aren't changes to the notes, but undo goes through both.
  await expect(changes(page)).toHaveText('1 change');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(marks(page)).toHaveCount(1);
  await expect(changes(page)).toHaveText('1 change');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(changes(page)).toHaveText('No changes yet');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Pencil', exact: true })).toBeFocused();
});

test('prints marks, unless they are switched off', async ({ page }) => {
  const plain = await exported(page, 'To print PDF');
  await takePencil(page);
  await type(page, 'light bow here');
  await tool(page, 'Done').click();
  const written = await exported(page, 'To print PDF');
  expect(written.bytes.length).toBeGreaterThan(plain.bytes.length + 1000);
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: 'To print PDF' }).click();
  await page.getByRole('dialog').getByRole('switch', { name: 'Pencil marks' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Save as PDF' }).click(),
  ]);
  const bytes = Buffer.concat(await (await download.createReadStream()).toArray());
  expect(Math.abs(bytes.length - plain.bytes.length)).toBeLessThan(1000);
});

test('scrolls with two fingers, and writes with one', async ({ page, browserName, hasTouch }) => {
  test.skip(!hasTouch || browserName !== 'chromium', 'Only Chromium can send two fingers.');
  await takePencil(page);
  const viewport = page.locator('[data-score-viewport]');
  const box = (await surface(page).boundingBox())!;
  const frame = (await viewport.boundingBox())!;
  const at = { x: box.x + box.width / 3, y: frame.y + frame.height - 40 };
  const session = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, id) => ({ ...p, id })) });
  const fingers = (up: number) => [0, 80].map((right) => ({ x: at.x + right, y: at.y - up }));
  await send('touchStart', fingers(0));
  for (let up = 10; up <= 60; up += 10) await send('touchMove', fingers(up));
  await send('touchEnd', []);
  await expect(marks(page)).toHaveCount(0);
  expect(await viewport.evaluate((v) => v.scrollTop)).toBeGreaterThan(20);
  await send('touchStart', [at]);
  for (let right = 10; right <= 60; right += 10) await send('touchMove', [{ x: at.x + right, y: at.y }]);
  await send('touchEnd', []);
  await expect(marks(page)).toHaveCount(1);
});

test('keeps marks for each level of a recording', async ({ page }) => {
  test.skip(test.info().project.name === 'phone', 'Levels are under More there.');
  await page.goto('about:blank');
  await reachPractice(page);
  await takePencil(page);
  await type(page, 'easy');
  await tool(page, 'Done').click();
  await page.getByRole('button', { name: /^Level, / }).click();
  await page.getByRole('radio', { name: 'Expert' }).click({ force: true });
  await expect(marks(page)).toHaveCount(0);
  await close(page);
});
