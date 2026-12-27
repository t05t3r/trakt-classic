import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ReactionEmoji from './ReactionEmoji.svelte';

describe('component: ReactionEmoji', () => {
  // The box and the font size are CSS keyed on `data-size`.
  it.each<[ReactionType, string]>([
    ['like', '👍'],
    ['dislike', '👎'],
    ['love', '❤️'],
    ['laugh', '😂'],
    ['shocked', '😱'],
    ['bravo', '👏'],
    ['spoiler', '🫣'],
  ])(
    "should draw %s as the system's emoji, hidden from a screen reader, in the box of its size",
    (type, emoji) => {
      const { container } = render(ReactionEmoji, {
        props: { type, size: 'row' },
      });
      const box = container.querySelector('.trakt-reaction-emoji');

      expect(box).toHaveTextContent(emoji);
      expect(box).toHaveAttribute('aria-hidden', 'true');
      expect(box).toHaveAttribute('data-size', 'row');
    },
  );
});
