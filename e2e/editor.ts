import { expect, type Page } from './test';

/** What is selected, beside the score. On a narrow screen it can be collapsed: see `openPanel`. */
export const panel = (page: Page) => page.getByRole('complementary', { name: 'Selected note' });
export const addPanel = (page: Page) => page.getByRole('complementary', { name: 'Add' });
export const changes = (page: Page) => page.getByTestId('changes');
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).first();
export const score = (page: Page) => page.getByRole('application');

/** Tablets have room for one panel, so each test opens the one it needs. */
export async function openPanel(page: Page, name: 'Add' | 'Selected note') {
  await page.getByRole('complementary', { name, exact: true }).waitFor();
  const closed = page.getByRole('button', { name: `Open ${name}` });
  if (await closed.isVisible()) await closed.click();
  // Waits until it is open, and so the other panel has closed where there is room for one, before anything else.
  await expect(page.getByRole('button', { name: `Collapse ${name}` })).toBeVisible();
}
/** Checks what the panel about the selected note says. */
export async function shows(page: Page, text: string | RegExp) {
  await openPanel(page, 'Selected note');
  await expect(panel(page)).toContainText(text);
}
/** Presses a button about the selected note. */
export async function pressDetail(page: Page, name: string) {
  await openPanel(page, 'Selected note');
  await panel(page).getByRole('button', { name, exact: true }).click();
}
/** A tool in the panel with everything that can be added. */
export const tool = (page: Page, name: string) => addPanel(page).getByRole('button', { name, exact: true });
export async function pressTool(page: Page, name: string) {
  await openPanel(page, 'Add');
  await tool(page, name).click();
}
/** Chooses what pressing the score does. */
export async function chooseMode(page: Page, name: 'Select' | 'Note' | 'Rest') {
  await openPanel(page, 'Add');
  await page.getByRole('radio', { name, exact: true }).check({ force: true });
}
/** Opens the list of changes. */
export const openChanges = (page: Page) => page.getByRole('button', { name: /^\d+ changes?$/ }).click();

/**
 * The middle of a notehead, which hangs at the top of notes with their stems down. The score can be drawn again while
 * the page settles, which takes its notes away for a moment, so this waits until the note is there to measure.
 */
export async function note(page: Page, index: number) {
  const found = page.locator('.vf-note').nth(index);
  let box: Awaited<ReturnType<typeof found.boundingBox>> = null;
  await expect.poll(async () => (box = await found.boundingBox())).not.toBeNull();
  const { x, y, width } = box!;
  return { x: x + width / 2, y: y + 5 };
}
