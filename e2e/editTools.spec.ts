import {
  addPanel,
  button,
  changes,
  chooseMode,
  note,
  openChanges,
  openPanel,
  panel,
  pressDetail,
  pressTool,
  score,
  shows,
  tool,
} from './editor';
import { close, exported, openSetting, reachEditor, toPractice } from './helpers';
import { expect, type Page, test } from './test';

const isPressed = async (page: Page, name: string, on: boolean) => {
  await openPanel(page, 'Add');
  await expect(tool(page, name)).toHaveAttribute('aria-pressed', String(on));
};
const isOn = (page: Page, name: string) => isPressed(page, name, true);
const isOff = (page: Page, name: string) => isPressed(page, name, false);
const choose = async (page: Page, count = 1) => {
  await score(page).focus();
  for (let i = 0; i < count; i++) await page.keyboard.press('ArrowRight');
};

test('changes length, dot and accidental from the toolbar', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  for (const name of ['Half note', 'Eighth note', 'Sixteenth note', 'Whole note', 'Quarter note']) {
    await pressTool(page, name);
    await shows(page, name);
    await isOn(page, name);
  }
  await pressTool(page, 'Dotted');
  await shows(page, 'Dotted quarter note');
  await pressTool(page, 'Dotted');
  for (const [name, pitch] of [
    ['Sharp', 'G♯4'],
    ['Flat', 'G♭4'],
    ['Natural', 'G4'],
  ]) {
    await pressTool(page, name);
    await shows(page, pitch);
  }
});

test('ties two notes of the same pitch', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await openPanel(page, 'Add');
  await expect(tool(page, 'Tie to next note')).toBeDisabled();
  await score(page).press('ArrowUp');
  await pressTool(page, 'Tie to next note');
  await isOn(page, 'Tie to next note');
  await expect(page.locator('.vf-tie, .vf-stavetie').first()).toBeAttached();
});

test('does everything dragging can do with the panel’s buttons', async ({ page }) => {
  await reachEditor(page);
  await choose(page, 2);
  await shows(page, 'A4');
  await pressDetail(page, 'Lower');
  await shows(page, 'G4');
  await pressDetail(page, 'Shorter');
  await shows(page, 'Dotted eighth note');
  await pressDetail(page, 'Longer');
  await shows(page, 'Quarter note');
  await pressDetail(page, 'Later');
  await shows(page, 'Beat 2.5');
  await pressDetail(page, 'Earlier');
  await shows(page, 'Measure 1, beat 2');
  await pressDetail(page, 'Delete');
  await shows(page, 'Quarter rest');
  await expect(page.getByText('The note is now a rest')).toBeVisible();
  await pressDetail(page, 'Add note');
  await openPanel(page, 'Add');
  await expect(page.getByRole('radio', { name: 'Note', exact: true })).toBeChecked();
});

/** The tools of some groups, by name. */
const toolsIn = async (page: Page, groups: string[]) => {
  await openPanel(page, 'Add');
  const names = [];
  for (const group of groups) {
    const tools = addPanel(page).getByRole('group', { name: group, exact: true }).getByRole('button');
    names.push(...(await tools.evaluateAll((all) => all.map((found) => found.ariaLabel!))));
  }
  return names;
};

test('adds and removes every symbol', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  const names = await toolsIn(page, ['Pause', 'Bowing', 'Ornaments', 'Accents and slurs', 'Loudness']);
  expect(names).toHaveLength(24);
  for (const name of names) {
    await pressTool(page, name);
    await isOn(page, name);
    await pressTool(page, name);
    await isOff(page, name);
  }
  // Each of these takes the place of the other.
  for (const [first, second] of [
    ['Down bow', 'Up bow'],
    ['pizz., Pluck', 'arco, Bow again'],
    ['tr, Trill', 'Short trill'],
    ['Mordent', 'Turn'],
    ['Turn', 'Tremolo'],
    ['Breath', 'Break'],
    ['p, Soft', 'f, Loud'],
    ['Getting louder', 'Getting softer'],
  ]) {
    await pressTool(page, first);
    await pressTool(page, second);
    await isOn(page, second);
    await isOff(page, first);
  }
});

test('removes symbols where they are listed', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await pressTool(page, 'f, Loud');
  await pressTool(page, 'Sign (segno)');
  await shows(page, /On this note\s*Loud/);
  await shows(page, /On this measure\s*Sign \(segno\)/);
  await pressDetail(page, 'Remove Loud');
  await pressDetail(page, 'Remove Sign (segno)');
  await expect(panel(page)).not.toContainText(/On this/);
});

test('chooses a finger with the buttons and the keyboard', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  // Worked out for G4, the first note.
  await shows(page, /Finger\s*3/);
  for (const finger of ['2', '1']) {
    await pressDetail(page, 'Previous finger');
    await shows(page, new RegExp(`Finger\\s*${finger}`));
  }
  await score(page).press('Shift+Digit4');
  await shows(page, /Finger\s*4/);
  await pressDetail(page, 'Remove Fourth finger');
  await shows(page, /Finger\s*3/);
  await score(page).press('2');
  await shows(page, 'Half note');
});

test.describe('signs', () => {
  // The notation library also works out how to play the score, which the app doesn't use, and gives up on odd orders.
  test.use({ expectedErrors: /^RepetitionCalculator/ });

  test('adds and removes every sign', async ({ page }) => {
    await reachEditor(page);
    await choose(page);
    const names = await toolsIn(page, ['Repeats and endings']);
    expect(names).toHaveLength(12);
    for (const name of names.filter((name) => !/^D\.[CS]\./.test(name))) {
      await pressTool(page, name);
      await isOn(page, name);
      await pressTool(page, name);
      await isOff(page, name);
    }
    for (const jump of ['D.C., back to the beginning', 'D.S., back to the sign'])
      for (const then of ['then play on', 'then play to Fine', 'then jump to the coda']) {
        for (const check of [isOn, isOff]) {
          await pressTool(page, jump);
          await addPanel(page).getByRole('button', { name: then }).click();
          await check(page, jump);
        }
      }
    await pressTool(page, 'End repeat');
    await pressTool(page, 'Closing bar');
    await isOff(page, 'End repeat');
  });
});

test('offers a rest only the symbols it can have', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await score(page).press('Delete');
  await openPanel(page, 'Add');
  await expect(tool(page, 'Staccato')).toBeDisabled();
  await expect(tool(page, 'Sharp')).toBeDisabled();
  await pressTool(page, 'Hold');
  await isOn(page, 'Hold');
});

test('drags the end of a slur to another note', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await pressTool(page, 'Slur');
  await shows(page, /Slur ends on\s*Measure 1, beat 2/);
  // Waits until the score has settled, as a new slur draws it again.
  await page.getByTestId('span-handle').first().hover();
  const handle = (await page.getByTestId('span-handle').first().boundingBox())!;
  const to = await note(page, 3);
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, handle.y, { steps: 5 });
  await page.mouse.up();
  await shows(page, /Slur ends on\s*Measure 1, beat 4/);
  await pressDetail(page, 'End earlier');
  await shows(page, /Slur ends on\s*Measure 1, beat 3/);
});

test('adds notes and rests of any length with the keyboard alone', async ({ page }) => {
  await reachEditor(page);
  await chooseMode(page, 'Note');
  for (const name of ['Whole note', 'Half note', 'Eighth note', 'Sixteenth note', 'Quarter note', 'Dotted', 'Sharp']) {
    await pressTool(page, name);
    await expect(page.getByTestId('score-draft').first()).toBeVisible();
  }
  await pressTool(page, 'Dotted');
  await score(page).focus();
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Enter', 'Space'])
    await page.keyboard.press(key);
  await expect(changes(page)).toHaveText('2 changes');
  await page.keyboard.press('Escape');
  // Drafts start on the middle line.
  await shows(page, 'B♯4');

  await chooseMode(page, 'Rest');
  for (const name of ['Whole rest', 'Half rest', 'Eighth rest', 'Sixteenth rest', 'Quarter rest', 'Dotted']) {
    await pressTool(page, name);
    await expect(page.getByTestId('score-draft').first()).toBeVisible();
  }
  await score(page).press('Enter');
  await expect(changes(page)).toHaveText('3 changes');
  await page.getByRole('button', { name: 'Done' }).click();
  await shows(page, 'Dotted quarter rest');
});

test('undoes and redoes with every usual shortcut', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await score(page).press('Alt+ArrowRight');
  await expect(changes(page)).toHaveText('1 change');
  for (const redo of ['ControlOrMeta+Shift+z', 'ControlOrMeta+y']) {
    await page.keyboard.press('ControlOrMeta+z');
    await expect(changes(page)).toHaveText('No changes yet');
    await expect(button(page, 'Undo')).toBeDisabled();
    await page.keyboard.press(redo);
    await expect(changes(page)).toHaveText('1 change');
    await expect(button(page, 'Redo')).toBeDisabled();
  }
});

test('stays inside the score and the violin’s range', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  for (let i = 0; i < 12; i++) await score(page).press('ArrowDown');
  await shows(page, 'G3');
  await score(page).press('Alt+ArrowLeft');
  await shows(page, 'Measure 1, beat 1');
  for (let i = 0; i < 35; i++) await score(page).press('ArrowUp');
  await shows(page, 'E7');
  for (let i = 0; i < 60; i++) await score(page).press('ArrowRight');
  await shows(page, 'Measure 6');
  await score(page).press('Escape');
  await shows(page, 'No note selected');
});

test('zooms the score and still finds the right note', async ({ page }) => {
  // Tall enough for the largest size above the playback bar.
  await page.setViewportSize({ width: 1280, height: 960 });
  await reachEditor(page);
  const zoomTo = async (size: string) => {
    await page.getByRole('button', { name: /^Size, / }).click();
    await page.getByRole('radio', { name: size, exact: true }).click({ force: true });
    await expect(page.getByRole('button', { name: `Size, ${size}` })).toBeVisible();
  };
  // While it is drawn again there is nothing to measure, and then this is neither more nor less.
  const widthOf = async () => (await page.locator('.vf-notehead').nth(2).boundingBox())?.width ?? Number.NaN;
  const before = await widthOf();
  await zoomTo('175%');
  await expect.poll(widthOf).toBeGreaterThan(before * 1.5);
  await expect(async () => {
    const { x, y } = await note(page, 2);
    await page.mouse.click(x, y);
    await openPanel(page, 'Selected note');
    await expect(panel(page)).toContainText('B4', { timeout: 500 });
  }).toPass();
  await zoomTo('75%');
  await expect.poll(widthOf).toBeLessThan(before);
});

test('plays jumps and a coda in the order they are written', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await pressTool(page, 'To Coda, jump to the coda');
  await choose(page, 4);
  await shows(page, 'Measure 2');
  await pressTool(page, 'D.C., back to the beginning');
  await page.getByRole('button', { name: 'D.C. al Coda then jump to the coda' }).click();
  await choose(page, 4);
  await shows(page, 'Measure 3');
  await pressTool(page, 'Coda');
  await toPractice(page);
  await openSetting(page, 'Sound');
  await page.getByRole('switch', { name: 'Match the score' }).click();
  await close(page);
  // Measures 1, 2, 1 again, then 3 to the end: one measure, or two seconds, more than the recording.
  await expect(page.getByTestId('playback-time')).toHaveText(/of 0:14$/);
  await page.getByRole('slider', { name: 'Position' }).fill('4.5');
  await expect(page.getByTestId('measure')).toContainText('Measure 1 of');
  await page.getByRole('slider', { name: 'Position' }).fill('6.5');
  await expect(page.getByTestId('measure')).toContainText('Measure 3 of');
});

test('resets from the editor, and only after asking', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await score(page).press('Delete');
  await openChanges(page);
  await button(page, 'Reset score').click();
  await page.getByRole('button', { name: 'Keep changes' }).click();
  await expect(changes(page)).toHaveText('1 change');
  await openChanges(page);
  await button(page, 'Reset score').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset score' }).click();
  await expect(changes(page)).toHaveText('No changes yet');
});

test('exports the notes as they were changed', async ({ page }) => {
  await reachEditor(page);
  await choose(page);
  await pressTool(page, 'Sharp');
  const xml = (await exported(page, 'For other music apps MusicXML')).bytes.toString();
  expect(xml).toContain('<pitch><step>G</step><alter>1</alter><octave>4</octave></pitch>');
});

test('fits five tools in a row, and the panels as close as drawn', async ({ page }) => {
  await reachEditor(page);
  await openPanel(page, 'Add');
  const boxes = await addPanel(page)
    .getByRole('group', { name: 'Length' })
    .getByRole('button')
    .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().toJSON() as DOMRect));
  const row = boxes.filter(({ top }) => top === boxes[0].top);
  expect(row).toHaveLength(5);
  const tablet = (page.viewportSize()?.width ?? 0) <= 1200;
  for (const { width, height } of row) {
    expect(width).toBeGreaterThanOrEqual(tablet ? 38 : 36);
    expect(height).toBeGreaterThanOrEqual(tablet ? 38 : 36);
  }
  const gaps = await page.locator('main').evaluate((main) => {
    const boxes = [...main.children]
      .map((child) => child.getBoundingClientRect())
      .filter(({ width, height }) => width > 0 && height > 100)
      .sort((a, b) => a.left - b.left);
    return boxes.slice(1).map((box, i) => Math.round(box.left - boxes[i].right));
  });
  expect(gaps).toEqual(gaps.map(() => (tablet ? 12 : 16)));
  expect(gaps.length).toBeGreaterThan(0);
});
