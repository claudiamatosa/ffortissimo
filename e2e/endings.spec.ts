import { close, exported, newSong, saved } from './helpers';
import { singInto } from './microphone';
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
const START = ['C5', 'D5', 'E5', 'F5'];
const FIRST = ['G5', 'A5', 'B5', 'C6'];
/** Two measures, with the first note of the second one selected. */
async function twoMeasures(page: Page) {
  await newSong(page);
  await page.keyboard.type('cdefgabc');
  await page.keyboard.press('Escape');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
}

test('tries an ending with only the keyboard, and finds both after a reload', async ({ page }) => {
  await twoMeasures(page);
  await page.keyboard.press('t');
  await expect(page.getByTestId('ending-mark')).toHaveText('Ending 2');
  await page.keyboard.type('ed');
  expect(await pitches(page)).toEqual([...START, 'E5', 'D5']);
  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await page.getByRole('radio', { name: 'Ideas' }).click({ force: true });
  await page.getByRole('button', { name: /^Ending 1/ }).click();
  await expect(page.getByTestId('ending-mark')).toHaveText('Ending 1');
  expect(await pitches(page)).toEqual([...START, ...FIRST]);
  await page.getByRole('button', { name: /^Ending 2/ }).click();
  expect(await pitches(page)).toEqual([...START, 'E5', 'D5']);
  await page.getByRole('button', { name: 'Keep only Ending 2' }).click();
  await expect(page.getByTestId('ending-mark')).toBeHidden();
  await expect(page.getByText('Ending 2 is kept. Any others are in the other ideas.')).toBeVisible();
  expect(await pitches(page)).toEqual([...START, 'E5', 'D5']);
});

test('records an ending after the measure before it', async ({ page }) => {
  await singInto(page, [69, 67, 66, 62]);
  await twoMeasures(page);
  await page.getByRole('radio', { name: 'Ideas' }).click({ force: true });
  await page.getByRole('button', { name: 'Try another ending' }).click();
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Starts at measure 2')).toBeVisible();
  await expect(page.getByText('Measure 3', { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Stop recording' }).click();
  expect(await pitches(page)).toEqual([...START, 'A4', 'G4', 'F#4', 'D4']);
  await expect(page.getByTestId('voice-line')).toBeVisible();
  // The voice goes with its ending.
  await page.getByRole('button', { name: /^Ending 1/ }).click();
  await expect(page.getByTestId('voice-line')).toBeHidden();
  await page.getByRole('button', { name: /^Ending 2/ }).click();
  await expect(page.getByTestId('voice-line')).toBeVisible();
  await close(page);
});

test('records an idea, finds it after a reload, and puts it into the score', async ({ page }) => {
  await singInto(page, [69, 67, 66, 62]);
  await twoMeasures(page);
  await page.keyboard.press('Escape');
  await page.getByRole('radio', { name: 'Ideas' }).click({ force: true });
  await page.getByRole('button', { name: 'Record an idea' }).click();
  await page.getByRole('button', { name: 'Use the microphone' }).click();
  await expect(page.getByText('Measure 2', { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Stop recording' }).click();
  await expect(page.getByText('Idea 1 is kept, with 4 notes.')).toBeVisible();
  expect(await pitches(page)).toEqual([...START, ...FIRST]);
  await saved(page);
  await page.reload();
  await page.locator('.vf-note').first().waitFor();
  await page.getByRole('radio', { name: 'Ideas' }).click({ force: true });
  await page.getByRole('button', { name: 'Play Idea 1' }).click();
  await expect(page.getByRole('button', { name: 'Stop Idea 1' })).toBeVisible();
  // It stops by itself at the end.
  await expect(page.getByRole('button', { name: 'Play Idea 1' })).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: /^Idea 1/ }).click();
  await page.getByRole('button', { name: 'Put in at measure 3' }).click();
  expect(await pitches(page)).toEqual([...START, ...FIRST, 'A4', 'G4', 'F#4', 'D4']);
  await expect(page.getByTestId('voice-line')).toBeVisible();
});
