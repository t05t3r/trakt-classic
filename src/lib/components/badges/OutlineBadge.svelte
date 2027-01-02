<script lang="ts">
  import type { OutlineBadgeProps } from './_internal/OutlineBadgeProps.ts';

  const { icon: Glyph, tone, children }: OutlineBadgeProps = $props();
</script>

<span class="trakt-outline-badge" data-tone={tone}>
  {#if Glyph}
    <Glyph class="outline-badge-glyph" aria-hidden="true" />
  {/if}
  {@render children()}
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-outline-badge {
    --outline-badge-color: var(--color-danger);

    @include outlined-label-box;

    flex: none;
    padding-inline: var(--ni-6);
    border-color: var(--outline-badge-color);
    color: var(--color-text-primary);

    &[data-tone='watch'] {
      --outline-badge-color: var(--color-action-watch);
    }

    &[data-tone='neutral'] {
      --outline-badge-color: var(--color-border);
    }

    :global(.outline-badge-glyph) {
      width: var(--icon-size-menu-check);
      height: var(--icon-size-menu-check);
      color: var(--outline-badge-color);
    }
  }
</style>
