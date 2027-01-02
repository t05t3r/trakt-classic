<script lang="ts">
  import { isInertTrigger } from '#lib/components/menus/isInertTrigger.ts';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import type { Hint } from '#lib/components/tooltip/Hint.ts';
  import type { ActionSideIconProps } from './_internal/ActionSideIconProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const { icon: Glyph, label, blocked, ...rest }: ActionSideIconProps =
    $props();

  const blockedState = $derived(toBlockedState({ label, blocked }));
  // An inert menu's trigger takes no input, so it shows no tooltip.
  const ownHint = $derived<Hint | undefined>(
    isInertTrigger(rest)
      ? undefined
      : { content: label, side: 'bottom', isPassThrough: true },
  );
</script>

<!-- After the spread, so a `Menu`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class={['trakt-action-side-icon', { 'is-blocked': blockedState.isBlocked }]}
  aria-label={blockedState.name ?? label}
  {...blockedState.props}
  {@attach hint(() => blockedState.hint ?? ownHint)}
>
  <Glyph class="action-side-glyph" aria-hidden="true" />
</button>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // `ActionButton` sets the strip's corners, and the colours except the strip's own hover background.
  .trakt-action-side-icon {
    @include button-reset;

    display: grid;
    flex: 1;
    place-items: center;
    width: var(--action-button-side-width);
    border-start-end-radius: var(--action-side-start-radius, var(--border-radius-none));
    border-end-end-radius: var(--action-side-end-radius, var(--border-radius-none));
    background: var(--action-side-background);
    color: var(--action-side-color);
    transition:
      background var(--transition-default),
      color var(--transition-default);

    :global(.action-side-glyph) {
      @include control-glyph(var(--icon-size-action-side));

      padding-inline: var(--ni-9) var(--ni-7);
      opacity: var(--action-side-icon-opacity);
      transition: opacity var(--transition-default);
    }

    &:focus-visible :global(.action-side-glyph) {
      opacity: 1;
    }

    // Its `ActionButton`, blocked too, dims the whole strip.
    &.is-blocked {
      cursor: not-allowed;
    }

    @include for-mouse {
      &:not(.is-blocked):hover {
        background: var(--color-action-side-background-hover);
      }

      &:not(.is-blocked):hover :global(.action-side-glyph) {
        opacity: 1;
      }
    }
  }
</style>
