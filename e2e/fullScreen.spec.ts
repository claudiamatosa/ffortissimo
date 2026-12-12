import { reachPractice } from './helpers';
import { expect, type Page, test } from './test';

const openButton = (page: Page) => page.getByRole('button', { name: 'Full screen', exact: true });
const closeButton = (page: Page) => page.getByRole('button', { name: 'Close full screen' });
const name = (page: Page) => page.getByRole('heading', { level: 1, name: 'northbound', exact: true });
const position = async (page: Page) => Number(await page.getByRole('slider', { name: 'Position' }).inputValue());

const reachFullScreen = async (page: Page) => {
  await reachPractice(page);
  await openButton(page).click();
  await expect(name(page)).toBeVisible();
  await page.locator('.vf-note').first().waitFor();
};

test('goes on playing while the score opens on the full screen and closes', async ({ page }) => {
  await reachPractice(page);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => position(page)).toBeGreaterThan(0.3);
  const before = await position(page);
  await openButton(page).click();
  await expect(name(page)).toBeFocused();
  await expect(page.locator('[data-current]').first()).toBeVisible();
  expect(await position(page)).toBeGreaterThanOrEqual(before);
  await closeButton(page).click();
  await expect(openButton(page)).toBeFocused();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  expect(await position(page)).toBeGreaterThan(before);
});

test('fills the window with the score, between the two bars', async ({ page }) => {
  await reachFullScreen(page);
  const boxes = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const [bar, score, playback] = ['header', '[data-score-viewport]', 'section[aria-label=Playback]'].map(box);
    return {
      top: bar.top,
      gaps: [score.top - bar.bottom, playback.top - score.bottom, innerHeight - playback.bottom].map(Math.round),
      width: score.width - innerWidth,
      scrolls: document.documentElement.scrollHeight > innerHeight + 1,
    };
  });
  expect(boxes).toEqual({ top: 0, gaps: [0, 0, 0], width: 0, scrolls: false });
  await expect(page.getByRole('navigation')).toHaveCount(0);
});

test('closes with Escape and with Back, and stays on the practice page', async ({ page }) => {
  await reachPractice(page);
  const title = page.getByRole('heading', { level: 1, name: 'Practice northbound' });
  for (const close of [() => page.keyboard.press('Escape'), () => page.goBack()]) {
    await openButton(page).click();
    await expect(name(page)).toBeVisible();
    await close();
    await expect(title).toBeVisible();
    // The browser takes a moment to leave it.
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  }
});

test('starts from a chosen note, and keeps the place after closing', async ({ page, isMobile }) => {
  await reachFullScreen(page);
  const note = (await page.locator('.vf-note').nth(5).boundingBox())!;
  const at = { x: note.x + note.width / 2, y: note.y + 5 };
  if (isMobile) await page.touchscreen.tap(at.x, at.y);
  else await page.mouse.click(at.x, at.y);
  const place = page.getByTestId('measure');
  await expect(place).not.toContainText('Measure 1 of 6 · Beat 1');
  const chosen = (await place.textContent())!;
  await closeButton(page).click();
  await expect(place).toHaveText(chosen);
});

test('stays open after a reload, and can still be closed', async ({ page }) => {
  await reachFullScreen(page);
  await expect(page).toHaveURL(/view=full/);
  // The song has to be saved before it can be opened again.
  await closeButton(page).click();
  await expect(page.getByText('Saved in this browser').first()).toBeVisible();
  await openButton(page).click();
  await page.reload();
  await expect(name(page)).toBeVisible();
  await closeButton(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Practice northbound' })).toBeVisible();
});

test('draws larger notes than on the page, except on phones', async ({ page, isMobile }) => {
  await reachPractice(page);
  const height = async () => {
    await page.locator('.vf-note').first().waitFor();
    return (await page.locator('.vf-stave').first().boundingBox())!.height;
  };
  const before = await height();
  await openButton(page).click();
  await expect(name(page)).toBeVisible();
  const ratio = (await height()) / before;
  if (isMobile) expect(ratio).toBeCloseTo(1, 1);
  else expect(ratio).toBeGreaterThan(1.2);
});

test('works where the browser has no full screen, as on iPhones', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(Element.prototype, 'requestFullscreen'));
  await reachFullScreen(page);
  await closeButton(page).click();
  await expect(openButton(page)).toBeFocused();
});
