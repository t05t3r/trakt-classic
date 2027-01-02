import type { ReactionType } from '#lib/requests/models/ReactionType.ts';
import { describe, expect, it } from 'vitest';
import { toReactionLabel } from './toReactionLabel.ts';

describe('toReactionLabel', () => {
  it.each<[ReactionType, string]>([
    ['like', 'Like'],
    ['dislike', 'Dislike'],
    ['love', 'Love'],
    ['laugh', 'Laugh'],
    ['shocked', 'Shocked'],
    ['bravo', 'Bravo'],
    ['spoiler', 'Spoiler'],
  ])('should name %s', (type, label) => {
    expect(toReactionLabel(type)).toBe(label);
  });
});
