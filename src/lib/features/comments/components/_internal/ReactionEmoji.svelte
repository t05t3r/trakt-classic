<script lang="ts">
  import type { ReactionType } from '#lib/requests/models/ReactionType.ts';
  import { REACTION_EMOJI } from '#lib/features/comments/_internal/REACTION_EMOJI.ts';

  // Where it stands: in a button, in a row of the panel, or alone to be picked.
  const {
    type,
    size,
  }: {
    type: ReactionType;
    size: 'button' | 'row' | 'pick';
  } = $props();
</script>

<span class="trakt-reaction-emoji" data-size={size} aria-hidden="true">
  {REACTION_EMOJI[type]}
</span>

<style lang="scss">
  // A box of a set size, so no width depends on the system's emoji font.
  .trakt-reaction-emoji {
    display: inline-grid;
    flex: none;
    place-items: center;
    line-height: var(--line-height-tag);

    &[data-size='button'] {
      width: var(--ni-16);
      height: var(--ni-16);
      font-size: var(--font-size-reaction-button);
    }

    &[data-size='row'] {
      width: var(--ni-22);
      height: var(--ni-22);
      font-size: var(--font-size-reaction-row);
    }

    &[data-size='pick'] {
      width: var(--ni-28);
      height: var(--ni-28);
      font-size: var(--font-size-reaction-pick);
    }
  }
</style>
