import * as m from '#lib/features/i18n/messages.ts';
import type { ReactionType } from '#lib/requests/models/ReactionType.ts';

const REACTION_LABELS: Readonly<Record<ReactionType, () => string>> = {
  like: m.text_reaction_like,
  dislike: m.text_reaction_dislike,
  love: m.text_reaction_love,
  laugh: m.text_reaction_laugh,
  shocked: m.text_reaction_shocked,
  bravo: m.text_reaction_bravo,
  spoiler: m.text_reaction_spoiler,
};

export function toReactionLabel(type: ReactionType): string {
  return REACTION_LABELS[type]();
}
