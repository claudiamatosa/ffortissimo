import { chooseFile, openApp, recordText, type Scenario } from './helpers';
import { expect, test } from './test';

test('shows progress and can be cancelled', async ({ page }) => {
  await openApp(page, 'slow');
  await chooseFile(page);
  await expect(page.getByRole('heading', { name: 'Making your violin score' })).toBeVisible();
  const bar = page.getByRole('progressbar');
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(10);
  const phone = (page.viewportSize()?.width ?? 0) <= 700;
  const reminder = phone
    ? 'Please keep this page open until it’s ready.'
    : 'Please keep this tab open until the score is ready.';
  await expect(page.getByText(reminder)).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Add music' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  // A cancelled song must not finish later and take over the page.
  await page.waitForTimeout(1500);
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toHaveCount(0);
});

const failures: [Scenario, string][] = [
  ['unsupported', 'Scores can’t be made in this browser'],
  ['download', 'The audio tools didn’t download'],
  ['no-melody', 'We couldn’t find a clear melody'],
  ['no-beat', 'We couldn’t find a steady beat'],
  ['failed', 'Something went wrong'],
];

for (const [scenario, message] of failures) {
  test(`explains the "${scenario}" failure and lets you start again`, async ({ page }) => {
    await openApp(page, scenario);
    await chooseFile(page);
    await expect(page.getByRole('alert')).toContainText(message);
    await expect(page.getByRole('link', { name: 'Your music' })).toBeVisible();
    await expect(page.getByLabel('Choose another file')).toBeAttached();
  });
}

test('tries the same song again after a failed download', async ({ page }) => {
  await openApp(page, 'download');
  await chooseFile(page);
  await expect(page.getByRole('alert')).toContainText('The audio tools didn’t download');
  await page.evaluate(() => history.replaceState(null, '', '?engine=ok'));
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /^Practice / })).toBeVisible();
});

test('keeps a readable log of what has happened', async ({ page }) => {
  await openApp(page, 'slow');
  const seen = await recordText(page, '[data-testid=step]');
  await chooseFile(page);
  const log = page.getByRole('log', { name: 'What’s happening' });
  for (const entry of [
    'Opened northbound.mp3, 0:12 long',
    'The audio tools are ready',
    'Separated the voice from the backing',
    'Found 22 notes, and tidied away 3 slides and stray sounds',
  ])
    await expect(log).toContainText(entry);
  // The current step also shows how much of the song is finished.
  const steps = await seen();
  for (const step of ['Separate the voice', 'Find the notes'])
    expect(steps.filter((text) => text.includes(step)).join()).toContain('Finished 0:06 of 0:12');
});

test('shows less on phones: how far it is, the latest news and a short reminder', async ({ page }) => {
  const phone = (page.viewportSize()?.width ?? 0) <= 700;
  await openApp(page, 'slow');
  await chooseFile(page);
  const log = page.getByRole('log', { name: 'What’s happening' });
  await expect(log).toContainText('The audio tools are ready');
  const first = log.getByText('Opened northbound.mp3, 0:12 long');
  const heading = page.getByRole('heading', { name: 'What’s happening' });
  const details = page.getByText('northbound.mp3 · 0:12');
  const percent = page.getByText(/^\d+%$/);
  const percentAndStep = page.getByText(/^\d+%, /);
  if (phone) {
    await expect(first).toBeHidden();
    await expect(heading).toBeHidden();
    await expect(details).toBeHidden();
    await expect(log.locator('li').last()).toBeVisible();
    await expect(percent).toBeVisible();
    await expect(percentAndStep).toBeHidden();
    await expect(page.getByText('Please keep this tab open until the score is ready.')).toBeHidden();
  } else {
    await expect(first).toBeVisible();
    await expect(heading).toBeVisible();
    await expect(details).toBeVisible();
    await expect(percentAndStep).toBeVisible();
    await expect(percent).toBeHidden();
    await expect(page.getByText('Please keep this page open until it’s ready.')).toBeHidden();
  }
});

test('shows where the work stopped, and credits the tools on Your music', async ({ page }) => {
  await openApp(page, 'no-melody');
  await chooseFile(page);
  await expect(page.getByText('northbound wasn’t made into a score')).toBeVisible();
  await expect(page.getByTestId('step').filter({ hasText: 'Stopped here' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Your music' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  const demucs = page.getByRole('link', { name: /^HTDemucs by Meta/ });
  await expect(demucs).toHaveAttribute('href', 'https://github.com/facebookresearch/demucs');
  await expect(demucs).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: /^The code for ffortissimo is on GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/claudiamatosa/ffortissimo',
  );
});
