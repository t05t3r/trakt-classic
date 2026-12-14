import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

type WriteCachedFileParams = { dir: string; path: string; bytes: Uint8Array };

export async function writeCachedFile(
  { dir, path, bytes }: WriteCachedFileParams,
): Promise<void> {
  const target = join(dir, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
}
