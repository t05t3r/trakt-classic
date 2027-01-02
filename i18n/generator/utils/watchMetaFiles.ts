import { type FSWatcher, watch } from 'node:fs';

// One save raises several events, so a regeneration waits until they stop.
const QUIET_WINDOW = 100;

type WatchMetaFilesParams = {
  readonly input: string;
  readonly generate: () => Promise<void>;
};

/**
 * Generates at once, then once per save of a .json file in `input`, one run at
 * a time. Only a failure of the first run rejects.
 */
export async function watchMetaFiles({
  input,
  generate,
}: WatchMetaFilesParams): Promise<FSWatcher> {
  const changed = new Set<string>();
  let quiet: NodeJS.Timeout | undefined;

  const regenerate = async () => {
    console.log('🚀 Regenerating...');
    try {
      await generate();
    } catch (error) {
      console.error('❌ Generation failed:', error);
    }
  };

  const queueRun = () => {
    console.log(`\n🔄 Files changed: ${[...changed].join(', ')}`);
    changed.clear();
    lastRun = lastRun.then(regenerate);
    // A failed first run keeps the chain rejected, and is thrown below.
    lastRun.catch(() => {});
  };

  // Watching starts before the first run, so a save made during it counts.
  const watcher = watch(input, (_event, file) => {
    if (!file?.endsWith('.json')) return;

    changed.add(file);
    clearTimeout(quiet);
    quiet = setTimeout(queueRun, QUIET_WINDOW);
  });
  let lastRun = generate();

  try {
    await lastRun;
  } catch (error) {
    watcher.close();
    throw error;
  }

  return watcher;
}
