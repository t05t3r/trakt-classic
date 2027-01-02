<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import type { HeroTagProps } from './HeroTagProps.ts';

  const { type, text, tooltip }: HeroTagProps = $props();
</script>

<span
  class={['trakt-hero-tag no-wrap', { ellipsis: type === 'role' }]}
  data-type={type}
  {@attach hint(() => (tooltip ? { content: tooltip } : undefined))}
>
  {text}
  {#if tooltip}
    <span class="tag-tooltip">{tooltip}</span>
  {/if}
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-hero-tag {
    @include heavy-heading-font;

    position: relative;
    padding-inline: var(--segment-bar-padding-inline);
    color: var(--color-text-primary);

    @include episode-type-color(background-color);

    &[data-type='credits'] {
      background-color: var(--color-credits-tag-background);
      color: var(--color-credits-tag-text);
    }

    &[data-type='role'] {
      background-color: var(--color-accent);
    }

    .tag-tooltip {
      @include visually-hidden;
    }
  }
</style>
