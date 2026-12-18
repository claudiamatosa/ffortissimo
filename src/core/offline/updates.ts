/** What checking for an update found. `updating` is followed by the page opening again in the new version. */
export type UpdateCheck = 'latest' | 'updating' | 'offline' | 'failed';

/** The worker that keeps the app's files, beside the page. */
const WORKER = './sw.js';

/**
 * Lets the app open without a connection, from the next visit on. Browsers look for a new version each time the app
 * opens, and here also whenever the connection comes back. A new version takes over by itself, and is used the next
 * time the app opens.
 */
export async function startOffline(container: ServiceWorkerContainer | undefined = navigator.serviceWorker) {
  if (!container) return;
  try {
    const registration = await container.register(WORKER, { updateViaCache: 'none' });
    window.addEventListener('online', () => void registration.update().catch(() => {}));
  } catch (error) {
    // The app still works, only not offline, as in a private window of some browsers.
    console.warn('The app can’t be kept for offline use', error);
  }
}

/** Looks for a new version now. If there is one, the page opens again in it as soon as it is kept. */
export async function checkForUpdate(
  container: ServiceWorkerContainer | undefined = navigator.serviceWorker,
  reload = () => location.reload(),
): Promise<UpdateCheck> {
  if (!navigator.onLine) return 'offline';
  const registration = await container?.getRegistration().catch(() => undefined);
  if (!registration) return 'failed';
  try {
    await registration.update();
  } catch {
    return navigator.onLine ? 'failed' : 'offline';
  }
  const coming = registration.installing ?? registration.waiting;
  if (!coming) return 'latest';
  container!.addEventListener('controllerchange', reload, { once: true });
  return 'updating';
}
