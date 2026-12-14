import { close, exported, newSong, saved } from './helpers';
import { singInto } from './microphone';
import { expect, type Page, test } from './test';

test.beforeEach(() => {
  test.skip(test.info().project.name === 'phone', 'Composing needs a bigger screen.');
});

/** What each part of the exported file has, by its name. */
async function parts(page: Page) {
  const xml = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  const names = [...xml.matchAll(/<part-name>(.*?)<\/part-name>/g)].map(([, name]) => name);
  const music = [...xml.matchAll(/<part id="P\d">(.*?)<\/part>/gs)].map(([, part]) =>
    [...part.matchAll(/<step>(.)<\/step>(?:<alter>(-?1)<\/alter>)?<octave>(\d)/g)]
      .map(([, step, alter, octave]) => `${step}${alter === '1' ? '#' : ''}${octave}`)
      .join(' '),
  );
  return Object.fromEntries(names.map((name, i) => [name, music[i]]));
}
/** The heads of quarter notes: those of the first staff, then the second, in each measure. Rests have no stem. */
const notesOf = (page: Page) => page.locator('.vf-stavenote:has(.vf-stem) .vf-notehead');
const opened = (page: Page, name: string) =>
  expect(page.getByRole('button', { name, exact: true, pressed: true })).toBeVisible();

/** C5 to F5 for the first violin, and an empty second one that is ready to write. */
async function duet(page: Page) {
  await newSong(page);
  await page.keyboard.type('cdef');
  await page.getByRole('button', { name: 'Add a second violin' }).click();
  await opened(page, 'Violin 2');
}

test('writes a duet with only the keyboard, and finds it after a reload', async ({ page }) => {
  await newSong(page);
  await page.keyboard.type('cdef');
  await page.getByRole('button', { name: 'Add a second violin' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.type('cde');
  await page.keyboard.press('v');
  await opened(page, 'Violin 1');
  await page.keyboard.type('g');
  const music = { 'Violin 1': 'C5 D5 E5 G5', 'Violin 2': 'C5 D5 E5' };
  expect(await parts(page)).toEqual(music);
  await page.keyboard.press('v');
  await opened(page, 'Violin 2');
  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await opened(page, 'Violin 2');
  expect(await parts(page)).toEqual(music);
});

test('draws the notes of both at the same places', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('cdef');
  await page.keyboard.press('Escape');
  const heads = notesOf(page);
  await expect(heads).toHaveCount(8);
  const boxes = await Promise.all((await heads.all()).map(async (head) => (await head.boundingBox())!));
  const [upper, lower] = [boxes.slice(0, 4), boxes.slice(4)];
  upper.forEach((box, i) => {
    expect(Math.abs(box.x - lower[i].x)).toBeLessThan(2);
    expect(lower[i].y).toBeGreaterThan(box.y + 40);
  });
});

test('a press on the other staff opens that violin, and chooses or writes there', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('cdef');
  // Writing: a press on the first staff writes there, in the third beat.
  const heads = notesOf(page);
  await expect(heads).toHaveCount(8);
  const third = (await heads.nth(2).boundingBox())!;
  await page.mouse.click(third.x + third.width / 2, third.y + third.height / 2 + 9);
  await opened(page, 'Violin 1');
  await expect.poll(async () => (await parts(page))['Violin 1']).toBe('C5 D5 C5 F5');
  expect((await parts(page))['Violin 2']).toBe('C5 D5 E5 F5');
  await page.keyboard.press('Escape');

  const low = (await heads.nth(5).boundingBox())!;
  await page.mouse.click(low.x + low.width / 2, low.y + low.height / 2);
  await opened(page, 'Violin 2');
  await expect(page.getByRole('application')).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => parts(page)).toEqual({ 'Violin 1': 'C5 D5 C5 F5', 'Violin 2': 'C5 E5 E5 F5' });
});

test('mutes one violin, and undo goes back through both', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('c');
  const mute = page.getByRole('button', { name: 'Mute Violin 1' });
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Violin 1', exact: true }).click();
  await opened(page, 'Violin 1');
  const undo = page.getByRole('banner').getByRole('button', { name: 'Undo' });
  await undo.click();
  await opened(page, 'Violin 2');
  expect((await parts(page))['Violin 2']).toBe('');
  await undo.click();
  await expect(page.getByRole('button', { name: 'Add a second violin' })).toBeVisible();
  expect(await parts(page)).toEqual({ Violin: 'C5 D5 E5 F5' });
});

test('records into the open violin, with the voice over that staff', async ({ page }) => {
  await singInto(page, [62, 64, 66, 67]);
  await duet(page);
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Measure 2', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Violin 1', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Stop recording' }).click();
  expect(await parts(page)).toEqual({ 'Violin 1': 'C5 D5 E5 F5', 'Violin 2': 'D4 E4 F#4 G4' });
  const voice = page.getByTestId('voice-line').locator('path');
  await expect(voice).toBeVisible();
  // Over the notes of the second staff, below all those of the first.
  const first = (await notesOf(page).first().boundingBox())!;
  expect((await voice.boundingBox())!.y).toBeGreaterThan(first.y + 40);
  // Opening the other one leaves it there.
  const before = await voice.boundingBox();
  await page.getByRole('button', { name: 'Violin 1', exact: true }).click();
  await opened(page, 'Violin 1');
  expect((await voice.boundingBox())!.y).toBeCloseTo(before!.y, 0);
  await close(page);
});

test('keeps pencil marks on the staff they were written on', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('cdef');
  await page.keyboard.press('Escape');
  await page.keyboard.press('p');
  const heads = notesOf(page);
  await expect(heads).toHaveCount(8);
  const note = (await heads.nth(6).boundingBox())!;
  const middle = { x: note.x + note.width / 2, y: note.y + note.height / 2 };
  await page.mouse.move(middle.x - 15, middle.y);
  await page.mouse.down();
  for (const [x, y] of [
    [0, -14],
    [15, 0],
    [0, 14],
    [-15, 0],
  ])
    await page.mouse.move(middle.x + x, middle.y + y, { steps: 4 });
  await page.mouse.up();
  const mark = page.getByTestId('pencil-marks').first().locator('[data-mark]');
  await expect(mark).toHaveCount(1);
  const at = (await mark.boundingBox())!;
  expect(at.y + at.height / 2).toBeCloseTo(middle.y, -1);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Remove the second violin' }).click();
  await expect(mark).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).first().click();
  await expect(mark).toHaveCount(1);
});

test('tries another ending for both violins', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('cdefg');
  await page.keyboard.press('Escape');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('t');
  await expect(page.getByTestId('ending-mark')).toHaveText('Ending 2');
  const before = await parts(page);
  expect(before['Violin 2']).not.toContain('G5');
  await page.getByRole('button', { name: /^Ending 1/ }).click();
  expect(await parts(page)).toEqual({ 'Violin 1': 'C5 D5 E5 F5', 'Violin 2': 'C5 D5 E5 F5 G5' });
});
