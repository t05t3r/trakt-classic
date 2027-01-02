import { navigating, updated } from '$app/state';

const RELOADED_KEY = 'reloaded-for-stale-chunk';

// A lazy import's own chunk. SvelteKit recovers its route chunks, under `nodes/`, by itself.
const LAZY_CHUNK_PATH = '/immutable/chunks/';

function claimReload(): boolean {
  try {
    if (sessionStorage.getItem(RELOADED_KEY)) return false;

    sessionStorage.setItem(RELOADED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

// Reloads the page, once a session, when a new version of the app took a lazy chunk away.
export async function reloadForStaleChunk(
  { payload }: Pick<VitePreloadErrorEvent, 'payload'>,
): Promise<void> {
  if (!navigator.onLine) return;
  if (!payload.message.includes(LAZY_CHUNK_PATH)) return;
  if (!(await updated.check())) return;
  if (navigating.to) return;
  if (!claimReload()) return;

  window.location.reload();
}
