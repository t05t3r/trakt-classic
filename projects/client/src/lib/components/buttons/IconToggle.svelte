<script lang="ts">
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { IconToggleProps } from './_internal/IconToggleProps.ts';

  const { label, pressed, onToggle, children }: IconToggleProps = $props();
</script>

<button
  type="button"
  class="trakt-icon-toggle"
  aria-label={label}
  aria-pressed={pressed}
  onclick={onToggle}
  {@attach hint(() => ({ content: label }))}
>
  {@render children()}
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-icon-toggle {
    @include button-reset;
    @include hanging-icon-control(
      var(--icon-size-control),
      var(--control-height)
    );

    color: var(--color-text-primary);

    // An icon trigger hangs 5 past its end and 6 past its start, so the boxes meet and do not overlap.
    @include for-mobile {
      margin-inline-start: var(--ni-neg-5);
    }

    &:not(:last-child) {
      margin-inline-end: var(--ni-neg-4);
    }

    @include for-mouse {
      &:hover {
        @include icon-control-raised;
      }
    }

    :global(svg) {
      @include control-glyph(var(--icon-size-control));
    }
  }
</style>
