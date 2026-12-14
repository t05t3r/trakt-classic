import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished } from 'vitest';

// A temp dir of the test's own, removed once the test finishes.
export async function makeCacheDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'image-cache-'));
  onTestFinished(() => rm(dir, { recursive: true, force: true }));

  return dir;
}
