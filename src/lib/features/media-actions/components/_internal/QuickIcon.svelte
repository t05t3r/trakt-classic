<script lang="ts">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import type { QuickIconProps } from './QuickIconProps.ts';

  const {
    action,
    icon: Glyph,
    label,
    isSelected,
    isPending = false,
    isInert = false,
    isBlocked = false,
    onclick,
    ...rest
  }: QuickIconProps = $props();

  // Tabler's ban slashes the other way from Classic's, so the hide glyph flips.
  const glyphClass = $derived(
    action === 'hide' ? 'quick-icon-glyph trakt-icon-mirrored' : 'quick-icon-glyph',
  );
  const isIgnoringClicks = $derived(isInert || isBlocked);
  // A pending icon's spinner already shows why it ignores clicks.
  const isShownInert = $derived(isInert && !isPending);

  const handleClick: QuickIconProps['onclick'] = (event) => {
    if (isIgnoringClicks) return;

    onclick?.(event);
  };
</script>

<!-- After the spread, so a `Menu`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class={[
    'trakt-quick-icon',
    {
      'is-selected': isSelected,
      'is-blocked': isBlocked,
      'is-inert': isShownInert,
    },
  ]}
  data-action={action}
  aria-label={label}
  aria-busy={isPending}
  aria-disabled={isIgnoringClicks}
  onclick={handleClick}
>
  {#if isPending}
    <PendingSpinner />
  {:else}
    <Glyph class={glyphClass} aria-hidden="true" />
  {/if}
</button>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // The caller sets the slot and glyph sizes, for its strip or its toggle.
  .trakt-quick-icon {
    @include button-reset;

    --quick-icon-color: var(--color-action-watch);
    --pending-spinner-size: var(--quick-icon-glyph-size);
    --pending-spinner-stroke: var(--icon-stroke-strip);

    position: relative;
    display: grid;
    place-items: center;
    width: var(--quick-icon-slot-width);
    height: var(--quick-icon-slot-height);
    color: var(--quick-icon-color);
    transition:
      background var(--transition-default),
      color var(--transition-default);

    &[data-action='list'] {
      --quick-icon-color: var(--color-action-list);
    }

    &[data-action='favorite'] {
      --quick-icon-color: var(--color-action-favorite);
    }

    &[data-action='hide'] {
      --quick-icon-color: var(--color-action-ignore);
      color: var(--color-action-ignore-icon);
    }

    // Drawn inside the box, so a strip at the viewport's edge keeps the ring on screen.
    @include inset-focus-ring;

    // Hooks a box that clips its strip at rounded corners sets, so the ring at each end follows them.
    &:first-child {
      border-start-start-radius: var(--quick-icons-start-radius, var(--ni-0));
      border-end-start-radius: var(--quick-icons-start-radius, var(--ni-0));
    }

    &:last-child {
      border-start-end-radius: var(--quick-icons-end-radius, var(--ni-0));
      border-end-end-radius: var(--quick-icons-end-radius, var(--ni-0));
    }

    &.is-selected {
      background: var(--quick-icon-color);
      color: var(--color-text-primary);
    }

    &.is-blocked,
    &.is-inert {
      @include blocked-control;
    }

    @include for-mouse {
      &:not(.is-blocked):not(.is-inert):hover {
        background: var(--quick-icon-color);
        color: var(--color-text-primary);
      }
    }

    :global(.quick-icon-glyph) {
      width: var(--quick-icon-glyph-size);
      height: var(--quick-icon-glyph-size);
      stroke-width: var(--icon-stroke-strip);
    }

    &[data-action='favorite'] :global(.quick-icon-glyph) {
      width: var(--quick-icon-star-size);
      height: var(--quick-icon-star-size);
    }
  }
</style>
