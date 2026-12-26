import { spoilerTagsIn } from './_internal/spoilerTagsIn.ts';

export function hasSpoilerTag(text: string): boolean {
  const tags = spoilerTagsIn(text);
  const firstOpen = tags.indexOf('open');

  return firstOpen !== -1 && tags.includes('close', firstOpen);
}
