import { afterEach, expect, test, vi } from 'vitest';
import { checkForUpdate, startOffline } from './updates';

afterEach(() => vi.restoreAllMocks());

function fakeContainer(found: { installing?: object; waiting?: object } = {}, updateFails = false) {
  const registration = {
    update: vi.fn(async () => {
      if (updateFails) throw new TypeError('Failed to fetch');
    }),
    installing: null,
    waiting: null,
    ...found,
  };
  let changed: () => void = () => {};
  const container = {
    register: vi.fn(async () => registration),
    getRegistration: vi.fn(async () => registration),
    addEventListener: vi.fn((_: string, listener: () => void) => {
      changed = listener;
    }),
  };
  return { container: container as unknown as ServiceWorkerContainer, registration, change: () => changed() };
}
const online = (on: boolean) => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(on);

test('keeps the app for offline use, and looks for updates when the connection comes back', async () => {
  const { container, registration } = fakeContainer();
  await startOffline(container);
  expect(container.register).toHaveBeenCalledWith('./sw.js', { updateViaCache: 'none' });
  window.dispatchEvent(new Event('online'));
  expect(registration.update).toHaveBeenCalledOnce();
});

test('carries on where the app can’t be kept', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { container } = fakeContainer();
  vi.mocked(container.register).mockRejectedValue(new Error('No service workers here'));
  await startOffline(container);
  await startOffline(undefined);
  expect(warn).toHaveBeenCalledOnce();
});

test('says when this is the latest version', async () => {
  online(true);
  expect(await checkForUpdate(fakeContainer().container)).toBe('latest');
});

test('opens the page again once a new version has taken over', async () => {
  online(true);
  const reload = vi.fn();
  const { container, change } = fakeContainer({ installing: {} });
  expect(await checkForUpdate(container, reload)).toBe('updating');
  expect(reload).not.toHaveBeenCalled();
  change();
  expect(reload).toHaveBeenCalledOnce();
});

test('says when there is no connection to check with', async () => {
  online(false);
  const { container, registration } = fakeContainer();
  expect(await checkForUpdate(container)).toBe('offline');
  expect(registration.update).not.toHaveBeenCalled();
});

test('says when checking didn’t work', async () => {
  online(true);
  expect(await checkForUpdate(fakeContainer({}, true).container)).toBe('failed');
  expect(await checkForUpdate(undefined)).toBe('failed');
});
