import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';

export function toFirstCover<E>(
  entries: ReadonlyArray<E> | undefined,
  toCover: (entry: E) => ImageUrl,
): ImageUrl | undefined {
  const first = entries?.at(0);

  return first === undefined ? undefined : toCover(first);
}
