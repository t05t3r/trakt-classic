import { makeTempDir } from '#test/beds/file/makeTempDir.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { watchMetaFiles } from './watchMetaFiles.ts';

describe('watchMetaFiles', () => {
  let input: string;
  let metaFile: string;

  beforeEach(async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    input = await makeTempDir();
    metaFile = join(input, 'en.json');
    await writeFile(metaFile, '"start"');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const watchInput = async (generate: () => Promise<void>) => {
    const watcher = await watchMetaFiles({ input, generate });
    onTestFinished(() => watcher.close());
  };

  const changes = () =>
    vi.mocked(console.log).mock.calls.filter(([line]) => line === '\n🔄 Files changed: en.json');

  const watchOutputs = async () => {
    const outputs: string[] = [];
    await watchInput(async () => {
      outputs.push(JSON.parse(await readFile(metaFile, 'utf-8')));
    });
    return outputs;
  };

  it.each([
    {
      how: 'writes the file in place',
      save: (text: string) => writeFile(metaFile, text),
    },
    {
      how: 'renames the file into place',
      save: async (text: string) => {
        await writeFile(`${metaFile}.tmp`, text);
        await rename(`${metaFile}.tmp`, metaFile);
      },
    },
  ])('should generate once per save that $how', async ({ save }) => {
    const outputs = await watchOutputs();

    for (const text of ['first', 'second', 'third']) {
      await save(JSON.stringify(text));
      await vi.waitFor(() => expect(outputs.at(-1)).toBe(text));
    }

    await waitNegativeClaim();
    expect(outputs).toEqual(['start', 'first', 'second', 'third']);
    expect(console.error).not.toHaveBeenCalled();
  });

  it('should keep watching after a save with invalid JSON', async () => {
    const outputs = await watchOutputs();

    await writeFile(metaFile, '{ "broken": ');
    await vi.waitFor(() =>
      expect(console.error).toHaveBeenCalledWith('❌ Generation failed:', expect.any(SyntaxError)),
    );
    await writeFile(metaFile, '"fixed"');

    await vi.waitFor(() => expect(outputs).toEqual(['start', 'fixed']));
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('should name only the .json files of a save', async () => {
    const outputs = await watchOutputs();

    await writeFile(join(input, 'notes.txt'), 'notes');
    await writeFile(metaFile, '"saved"');

    await vi.waitFor(() => expect(outputs).toEqual(['start', 'saved']));
    expect(console.log).toHaveBeenCalledWith('\n🔄 Files changed: en.json');
  });

  it('should run a save made during a regeneration after it', async () => {
    const reads: string[] = [];
    const outputs: string[] = [];
    const held = Promise.withResolvers<void>();
    await watchInput(async () => {
      const text = JSON.parse(await readFile(metaFile, 'utf-8'));
      reads.push(text);
      if (text === 'first') await held.promise;
      outputs.push(text);
    });

    await writeFile(metaFile, '"first"');
    await vi.waitFor(() => expect(reads).toEqual(['start', 'first']));
    await writeFile(metaFile, '"second"');
    await vi.waitFor(() => expect(changes()).toHaveLength(2));
    await waitNegativeClaim();
    expect(outputs).toEqual(['start']);

    held.resolve();
    await vi.waitFor(() => expect(outputs).toEqual(['start', 'first', 'second']));
  });

  it('should generate again for a save made during the first generation', async () => {
    const outputs: string[] = [];
    await watchInput(async () => {
      const text = JSON.parse(await readFile(metaFile, 'utf-8'));
      if (text === 'start') await writeFile(metaFile, '"saved"');
      outputs.push(text);
    });

    await vi.waitFor(() => expect(outputs).toEqual(['start', 'saved']));
  });

  it('should reject when the first generation fails', async () => {
    const failure = new Error('no meta files');

    await expect(watchMetaFiles({ input, generate: () => Promise.reject(failure) })).rejects.toBe(
      failure,
    );
  });

  it('should run no save made during a first generation that fails', async () => {
    const failure = new Error('no meta files');
    const generate = vi.fn(async () => {
      await writeFile(metaFile, '"first"');
      await vi.waitFor(() => expect(changes()).toHaveLength(1));
      await writeFile(metaFile, '"second"');
      await vi.waitFor(() => expect(changes()).toHaveLength(2));
      throw failure;
    });

    await expect(watchMetaFiles({ input, generate })).rejects.toBe(failure);
    await waitNegativeClaim();
    expect(generate).toHaveBeenCalledOnce();
  });
});
