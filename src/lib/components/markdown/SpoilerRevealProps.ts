import type { Snippet } from 'svelte';

export type SpoilerRevealProps = {
  children: Snippet;
  // `block` offers a visible "Reveal Spoilers"; under `inline` the blurred content is itself the button.
  display: 'block' | 'inline';
  // Reveals with no focus move unless its button held the focus, and latches: turning false again never conceals.
  revealed?: boolean;
  // Called on a press alone, not when `revealed` shows the content.
  onreveal?: () => void;
};
