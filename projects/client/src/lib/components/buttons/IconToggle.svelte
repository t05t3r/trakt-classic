<script lang="ts">
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { IconToggleProps } from './_internal/IconToggleProps.ts';

  const {
    label,
    pressed,
    onToggle,
    pressedTint = 'selected',
    children,
  }: IconToggleProps = $props();
</script>

<button
  type="button"
  class="trakt-icon-toggle"
  aria-label={label}
  aria-pressed={pressed}
  data-pressed-tint={pressedTint}
  onclick={onToggle}
  {@attach hint(() => ({ content: label }))}
>
  {@render children()}
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-icon-toggle {
    display: inline-flex;
    padding: var(--ni-0);
    border: none;
    background: none;
    color: var(--color-text-primary);
    cursor: pointer;
    transition: color var(--transition-default);

    &[aria-pressed='true'][data-pressed-tint='selected'] {
      color: var(--color-toggle-selected);
    }

    :global(svg) {
      @include control-glyph;
    }
  }
</style>
