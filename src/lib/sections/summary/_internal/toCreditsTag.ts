import * as m from '$lib/features/i18n/messages.ts';
import type { PostCredits } from '$lib/requests/models/PostCreditsSchema.ts';
import type { HeroTagProps } from './HeroTagProps.ts';

export function toCreditsTag(
  postCredits: ReadonlyArray<PostCredits>,
): HeroTagProps | undefined {
  const isDuring = postCredits.includes('during');
  const isAfter = postCredits.includes('after');

  if (isDuring && isAfter) {
    return {
      type: 'credits',
      text: m.tag_text_during_and_post_credits(),
      tooltip: m.tooltip_text_during_and_post_credits(),
    };
  }

  if (isDuring) {
    return {
      type: 'credits',
      text: m.tag_text_during_credits(),
      tooltip: m.tooltip_text_during_credits(),
    };
  }

  if (isAfter) {
    return {
      type: 'credits',
      text: m.tag_text_post_credits(),
      tooltip: m.tooltip_text_post_credits(),
    };
  }

  return undefined;
}
