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

    display: inline-flex;
    color: var(--color-text-primary);

    :global(svg) {
      @include control-glyph;
    }
  }
</style>
