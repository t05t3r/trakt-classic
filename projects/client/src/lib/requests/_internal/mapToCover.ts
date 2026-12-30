import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import { findDefined } from '$lib/utils/string/findDefined.ts';
import type { MediaEntry } from '../models/MediaEntry.ts';
import { mapToImage } from './mapToImage.ts';

type Images = {
  fanart?: string[];
};

export function mapToCover(
  images: Images | Nil,
): MediaEntry['cover'] {
  const coverCandidate = findDefined(...(images?.fanart ?? []));

  return {
    url: mapToImage({
      candidate: coverCandidate,
      placeholder: PLACEHOLDERS.fanart,
    }),
  };
}
