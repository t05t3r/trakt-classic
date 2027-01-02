import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import { findDefined } from '#lib/utils/string/findDefined.ts';
import type { PersonSummary } from '../models/PersonSummary.ts';
import { mapToImage } from './mapToImage.ts';

type Images = {
  headshot?: string[];
};

export function mapToHeadshot(
  images: Images | Nil,
): PersonSummary['headshot'] {
  const headshotCandidate = findDefined(...(images?.headshot ?? []));

  return {
    url: mapToImage({
      candidate: headshotCandidate,
      placeholder: PLACEHOLDERS.poster,
    }),
  };
}
