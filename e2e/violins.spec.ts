import { close, exported, newSong, openSetting, openShow, saved, songRows, toPractice, toSongs } from './helpers';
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
/** The heads of crotchets: those of the first staff, then the second, in each measure. Rests have no stem. */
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
  await expect(page.getByText('Bar 2', { exact: true })).toBeVisible({ timeout: 20_000 });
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

test('plays the other violin while recording, once that is switched on', async ({ page }) => {
  await singInto(page, [62, 64, 66, 67]);
  // Everything that plays once, in seconds. The clicks go round and round.
  await page.addInitScript(() => {
    const { start } = AudioBufferSourceNode.prototype;
    const played: number[] = [];
    Object.assign(window, { played });
    AudioBufferSourceNode.prototype.start = function (...when) {
      if (!this.loop && this.buffer) played.push(this.buffer.duration);
      start.apply(this, when);
    };
  });
  const played = () => page.evaluate(() => (window as unknown as { played: number[] }).played.splice(0));
  await duet(page);
  await page.keyboard.press('Escape');
  const record = page.getByRole('button', { name: 'Record', exact: true });
  const stop = page.getByRole('button', { name: 'Stop recording' });
  await played();
  await record.click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Get ready')).toBeVisible();
  expect(await played()).toEqual([]);
  await stop.click();

  await openSetting(page, 'Sound');
  await expect(page.getByText('We recommend headphones so that the microphone doesn’t hear it.')).toBeVisible();
  await page.getByRole('switch', { name: 'Hear the other violin' }).click();
  await close(page);
  await played();
  await record.click();
  await expect(page.getByText('Bar 2', { exact: true })).toBeVisible({ timeout: 20_000 });
  // A measure that is counted, and the one that the first violin has, at 84 beats a minute.
  const [along] = await played();
  expect(along).toBeCloseTo((8 * 60) / 84, 1);
  await stop.click();
  expect(await parts(page)).toEqual({ 'Violin 1': 'C5 D5 E5 F5', 'Violin 2': 'D4 E4 F#4 G4' });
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

test('practises both violins or one, and the next visit is the same', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('ga');
  await page.keyboard.press('Escape');
  await toPractice(page);
  const notes = notesOf(page);
  await expect(notes).toHaveCount(6);
  await opened(page, 'Violin 2');
  // Pressing a note of the first one opens it, and the fingerboard follows.
  const first = (await notes.first().boundingBox())!;
  await page.mouse.click(first.x + first.width / 2, first.y + first.height / 2);
  await opened(page, 'Violin 1');
  await openShow(page);
  const help = page.getByRole('complementary', { name: 'Playing help' });
  await expect(help).toContainText('C, second finger');
  await help.getByRole('radio', { name: 'Violin 2' }).click({ force: true });
  await expect(notes).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Mute Violin 1' })).toBeHidden();
  await expect(help).toContainText('G, third finger');
  await saved(page);
  await page.reload();
  await expect(notes).toHaveCount(2);
  await openShow(page);
  await help.getByRole('radio', { name: 'Both' }).click({ force: true });
  await expect(notes).toHaveCount(6);
});

test('plays one violin without the other, from the sound of the song', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('c');
  await toPractice(page);
  await openSetting(page, 'Sound');
  await page.getByRole('switch', { name: 'Violin 2' }).click();
  await expect(page.getByRole('slider', { name: 'Violin 2 volume' })).toBeHidden();
  await close(page);
  await expect(page.getByRole('button', { name: 'Mute Violin 2' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('beat-marker')).toBeVisible();
  // The band is over both staves.
  const [band, top, low] = await Promise.all([
    page.getByTestId('beat-marker').boundingBox(),
    notesOf(page).first().boundingBox(),
    notesOf(page).nth(4).boundingBox(),
  ]);
  expect(band!.y).toBeLessThan(top!.y);
  expect(band!.y + band!.height).toBeGreaterThan(low!.y);
});

test('prints one violin or both, and says in the list that it is a duet', async ({ page }) => {
  await duet(page);
  await page.keyboard.type('ga');
  await page.keyboard.press('Escape');
  const print = async (name: string) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click();
    await page.getByRole('button', { name: 'To print PDF' }).click();
    await page.getByRole('radio', { name }).click({ force: true });
    const started = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save as PDF' }).click();
    const file = (await started).suggestedFilename();
    await close(page);
    return file;
  };
  expect(await print('Both')).toBe('new-song-beginner.pdf');
  expect(await print('Violin 2')).toBe('new-song-beginner-violin-2.pdf');
  await saved(page);
  await toSongs(page);
  await expect(songRows(page)).toContainText('Composed duet');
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

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('shows one violin at a time', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await duet(page);
    await page.keyboard.type('ga');
    await toPractice(page);
    await saved(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const notes = notesOf(page);
    await expect(notes).toHaveCount(2);
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await expect(page.getByRole('radio', { name: 'Both' })).toBeHidden();
    await page.getByRole('radio', { name: 'Violin 1' }).click({ force: true });
    await close(page);
    await expect(notes).toHaveCount(4);
  });
});
