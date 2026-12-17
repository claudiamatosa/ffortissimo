import { chooseFile, fixture, openApp, openForSheet, openSetting, openWithoutGpu } from './helpers';
import { expect, test } from './test';

test('turns an MP3 into a score and backing track', async ({ page }) => {
  await openApp(page);
  await chooseFile(page);
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
  await expect(page.locator('.vf-note').first()).toBeVisible();
  await openSetting(page, 'Sound');
  await expect(page.getByRole('radio', { name: 'Backing', exact: true })).toBeChecked();
});

for (const format of ['wav', 'm4a', 'aac', 'flac', 'ogg', 'opus']) {
  test(`turns a ${format} file into a score`, async ({ page }) => {
    await openApp(page);
    await chooseFile(page, `tone.${format}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Practice tone' })).toBeVisible();
    await expect(page.locator('.vf-note').first()).toBeVisible();
  });
}

test('opens the file window from the upload icon', async ({ page }) => {
  await openApp(page);
  const chooser = page.waitForEvent('filechooser');
  await page.getByTestId('drop-icon').click();
  await (await chooser).setFiles(fixture('northbound.mp3'));
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
});

test('offers a photo only where the camera can open', async ({ page }) => {
  await openApp(page);
  const photo = page.getByText('Take a photo of sheet music');
  await expect(page.getByText('Choose a file')).toBeVisible();
  await expect(photo).toHaveCount(0);
  // Browsers on phones and tablets have this; the ones in these tests don't.
  await page.addInitScript(() => Object.defineProperty(HTMLInputElement.prototype, 'capture', { value: '' }));
  await openApp(page);
  await expect(photo).toBeVisible();
});

test('accepts a song dropped onto the page', async ({ page }) => {
  await openApp(page);
  const transfer = await page.evaluateHandle(
    async (bytes) => {
      const data = new DataTransfer();
      data.items.add(new File([new Uint8Array(bytes)], 'dropped.mp3', { type: 'audio/mpeg' }));
      return data;
    },
    [...(await import('node:fs')).readFileSync(fixture('northbound.mp3'))],
  );
  const zone = page.getByRole('group', { name: 'Add a recording or sheet music' });
  await zone.dispatchEvent('dragover', { dataTransfer: transfer });
  await expect(zone).toContainText('Drop to add your music');
  await zone.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.getByRole('heading', { level: 1, name: 'dropped' })).toBeVisible();
});

test('explains when the file is not audio, then accepts a good one', async ({ page }) => {
  await openApp(page);
  await chooseFile(page, 'notes.txt');
  await expect(page.getByRole('alert')).toContainText('We can’t use that kind of file');
  await chooseFile(page);
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
});

test('explains when a song cannot be read', { tag: '@chrome' }, async ({ page }) => {
  await openApp(page);
  await chooseFile(page, 'broken.mp3');
  await expect(page.getByRole('alert')).toContainText('We couldn’t read that file');
});

test('explains when a saved file cannot be opened', async ({ page }) => {
  await openApp(page);
  await page.getByLabel('Open saved music').setInputFiles(fixture('broken.ffortissimo'));
  await expect(page.getByRole('alert')).toContainText('isn’t an ffortissimo file');
});

test('makes a score without contacting any other site', async ({ page, baseURL }) => {
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    if (/^(http|ws)/.test(request.url()) && !request.url().startsWith(baseURL!)) elsewhere.push(request.url());
  });
  await openApp(page);
  await chooseFile(page);
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
  expect(elsewhere).toEqual([]);
});

test('goes back to waiting when a dragged song leaves, and refuses other files', async ({ page }) => {
  await openApp(page);
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['hello'], 'notes.txt', { type: 'text/plain' }));
    return data;
  });
  const zone = page.getByRole('group', { name: 'Add a recording or sheet music' });
  await zone.dispatchEvent('dragover', { dataTransfer: transfer });
  await expect(zone).toContainText('Drop to add your music');
  await zone.dispatchEvent('dragleave', { dataTransfer: transfer });
  await expect(zone).toContainText('Drag and drop a song');
  await zone.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.getByRole('alert')).toContainText('We can’t use that kind of file');
});

test('refuses a recording longer than ten minutes', { tag: '@chrome' }, async ({ page }) => {
  await openApp(page);
  // Eleven minutes of silence, at the lowest quality browsers read.
  const seconds = 660;
  const rate = 8000;
  const wav = Buffer.alloc(44 + seconds * rate, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  await page.getByLabel('Choose a file').setInputFiles({ name: 'long.wav', mimeType: 'audio/wav', buffer: wav });
  await expect(page.getByRole('alert')).toContainText('That music is too long');
});

test('makes a score slowly after the warning', async ({ page }) => {
  await openWithoutGpu(page, 'slow');
  await chooseFile(page);
  await expect(page.getByRole('dialog', { name: 'Making the score here will be slow' })).toBeVisible();
  await page.getByRole('button', { name: 'Make it anyway' }).click();
  // Phones have room only for a short reminder.
  const phone = (page.viewportSize()?.width ?? 0) <= 700;
  await expect(
    page.getByText(
      phone
        ? 'Please keep this page open until it’s ready.'
        : 'This may take a while. Not as long as tuning a viola, but a while.',
    ),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
});

test('opens a saved song with the same button as music', async ({ page }) => {
  await openApp(page);
  await page.getByLabel('Choose a file').setInputFiles(fixture('broken.ffortissimo'));
  await expect(page.getByRole('alert')).toContainText('isn’t an ffortissimo file');
  await expect(page.getByLabel('Open saved music')).toBeAttached();
});

test('leaves a slow score with Escape, and shows no steps before one starts', async ({ page }) => {
  await openWithoutGpu(page, 'slow');
  await chooseFile(page);
  await expect(page.getByRole('dialog')).toContainText('WebGPU');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Choose a file')).toBeAttached();
});

test('fits the window at every width, with the button to choose a file in view', async ({ page }) => {
  await openApp(page);
  for (const width of [320, 360, 701, 834, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.getByText('Choose a file', { exact: true }), `${width} pixels wide`).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('keeps the step markers small while a file is read, in every browser', async ({ page }) => {
  await openForSheet(page, 'slow');
  await chooseFile(page, 'two-pages.pdf');
  const markers = page.getByTestId('step').locator('svg');
  await expect(markers.first()).toBeVisible();
  // Safari once drew them as wide as the panel.
  for (const marker of await markers.all()) {
    const box = (await marker.boundingBox())!;
    expect([Math.round(box.width), Math.round(box.height)]).toEqual([30, 30]);
  }
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Add music' })).toBeVisible();
});

test.describe('on an iPhone', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  });

  test('lets any file be chosen, since files ending in .musicxml are greyed out there, and still refuses a wrong one', async ({
    page,
  }) => {
    await openApp(page);
    await expect(page.getByLabel('Choose a file')).not.toHaveAttribute('accept');
    await chooseFile(page, 'notes.txt');
    await expect(page.getByRole('alert')).toBeVisible();
    await chooseFile(page, 'ode-to-joy.musicxml');
    await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
  });
});

test('lists the kinds of file to choose from on a computer', async ({ page }) => {
  await openApp(page);
  await expect(page.getByLabel('Choose a file')).toHaveAttribute('accept', /\.musicxml/);
});
