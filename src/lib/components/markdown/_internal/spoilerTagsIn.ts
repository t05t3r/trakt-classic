import { SPOILER_TAG } from './SPOILER_TAG.ts';

const EVERY_TAG = new RegExp(SPOILER_TAG, `${SPOILER_TAG.flags}g`);

/** The spoiler tags of a text, in order. */
export function spoilerTagsIn(text: string): ReadonlyArray<'open' | 'close'> {
  return Array.from(
    text.matchAll(EVERY_TAG),
    ([tag]) => tag.includes('/') ? 'close' : 'open',
  );
}
